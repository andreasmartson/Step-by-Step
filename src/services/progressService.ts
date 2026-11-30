/** Minimaalne liides, mida vajame localStorage'ist. Testides saab anda asendaja. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface LevelProgress {
  stars: number;
  bestAccuracy: number;
}

export interface ProgressData {
  xp: number;
  /**
   * Vana vorming (enne osasid): terve taseme tulemus. Jäetakse alles, et varem
   * läbitud tasemed jääksid läbituks – sellise taseme kõik osad loetakse tehtuks.
   */
  levels: Record<number, LevelProgress>;
  /** Osade tulemused, võti kujul "tase.osa" (osa algab 0-st), nt "3.1". */
  parts: Record<string, LevelProgress>;
  /** Küsimuste ID-d, millele vastati valesti ja mida tuleks korrata. */
  review: string[];
  streak: { count: number; lastDay: string | null };
}

const STORAGE_KEY = 'sonasild/progress/v1';

const emptyProgress = (): ProgressData => ({
  xp: 0,
  levels: {},
  parts: {},
  review: [],
  streak: { count: 0, lastDay: null },
});

/** Mitu osa on igal tasemel. */
const PARTS = 3;

const partKey = (levelId: number, partIndex: number) => `${levelId}.${partIndex}`;

/** Kuupäev kujul YYYY-MM-DD kasutaja kohalikus ajas. */
const dayKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/**
 * Hoiab kasutaja edenemist: XP, osade ja tasemete tähed, kordamisnimekiri ja päevade seeria.
 *
 * Andmed on `private` – väljast saab neid muuta ainult meetodite kaudu (kapseldamine).
 * Salvestuskoht antakse konstruktoris (constructor injection), nii saab testides
 * kasutada päris localStorage'i asemel tavalist objekti.
 */
export class ProgressService {
  private data: ProgressData;

  constructor(
    private storage: StorageLike,
    private now: () => Date = () => new Date(),
  ) {
    this.data = this.load();
  }

  private load(): ProgressData {
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return emptyProgress();
      return { ...emptyProgress(), ...(JSON.parse(raw) as Partial<ProgressData>) };
    } catch {
      return emptyProgress();
    }
  }

  private save(): void {
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Salvestamine ei õnnestunud (nt privaatrežiim) – mäng töötab edasi ilma.
    }
  }

  getXp(): number {
    return this.data.xp;
  }

  /** Osa tähed (0 = tegemata). Vanas vormingus läbitud taseme osad saavad taseme tähed. */
  getPartStars(levelId: number, partIndex: number): number {
    return this.data.parts[partKey(levelId, partIndex)]?.stars ?? this.data.levels[levelId]?.stars ?? 0;
  }

  isPartCompleted(levelId: number, partIndex: number): boolean {
    return this.getPartStars(levelId, partIndex) > 0;
  }

  /** Osa on avatud, kui tase on avatud ja eelmine osa on tehtud. */
  isPartUnlocked(levelId: number, partIndex: number): boolean {
    return this.isUnlocked(levelId) && (partIndex === 0 || this.isPartCompleted(levelId, partIndex - 1));
  }

  /** Mitu osa tasemest on tehtud. */
  completedParts(levelId: number): number {
    let count = 0;
    for (let i = 0; i < PARTS; i++) if (this.isPartCompleted(levelId, i)) count++;
    return count;
  }

  /** Taseme tähed: osade tähtede ümardatud keskmine, kui kõik osad on tehtud. */
  getStars(levelId: number): number {
    if (this.completedParts(levelId) < PARTS) return 0;
    let sum = 0;
    for (let i = 0; i < PARTS; i++) sum += this.getPartStars(levelId, i);
    return Math.max(1, Math.round(sum / PARTS));
  }

  isCompleted(levelId: number): boolean {
    return this.completedParts(levelId) === PARTS;
  }

  /** Tase on avatud, kui see on esimene või eelmine tase on läbitud. */
  isUnlocked(levelId: number): boolean {
    return levelId === 1 || this.isCompleted(levelId - 1);
  }

  getReviewIds(): string[] {
    return [...this.data.review];
  }

  /** Kehtiv seeria: kui viimane mängupäev oli täna või eile. */
  getStreak(): number {
    const { count, lastDay } = this.data.streak;
    if (!lastDay) return 0;
    const today = this.now();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    return lastDay === dayKey(today) || lastDay === dayKey(yesterday) ? count : 0;
  }

  addXp(amount: number): void {
    this.data.xp += amount;
    this.save();
  }

  addToReview(questionId: string): void {
    if (!this.data.review.includes(questionId)) {
      this.data.review.push(questionId);
      this.save();
    }
  }

  removeFromReview(questionId: string): void {
    this.data.review = this.data.review.filter((id) => id !== questionId);
    this.save();
  }

  /**
   * Salvestab osa tulemuse (parim tulemus jääb alles).
   * Tagastab `true`, kui selle osaga sai kogu tase esimest korda läbitud.
   */
  completePart(levelId: number, partIndex: number, stars: number, accuracy: number): boolean {
    const wasCompleted = this.isCompleted(levelId);
    const key = partKey(levelId, partIndex);
    const previous = this.data.parts[key];
    this.data.parts[key] = {
      stars: Math.max(this.getPartStars(levelId, partIndex), stars),
      bestAccuracy: Math.max(previous?.bestAccuracy ?? this.data.levels[levelId]?.bestAccuracy ?? 0, accuracy),
    };
    this.save();
    return !wasCompleted && this.isCompleted(levelId);
  }

  /** Märgib, et täna mängiti. Uuendab seeriat. */
  markPlayedToday(): void {
    const today = dayKey(this.now());
    const { lastDay } = this.data.streak;
    if (lastDay === today) return;

    const yesterday = new Date(this.now());
    yesterday.setDate(yesterday.getDate() - 1);
    this.data.streak = {
      count: lastDay === dayKey(yesterday) ? this.data.streak.count + 1 : 1,
      lastDay: today,
    };
    this.save();
  }

  reset(): void {
    this.data = emptyProgress();
    this.storage.removeItem(STORAGE_KEY);
  }
}
