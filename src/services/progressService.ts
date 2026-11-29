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
  levels: Record<number, LevelProgress>;
  /** Küsimuste ID-d, millele vastati valesti ja mida tuleks korrata. */
  review: string[];
  streak: { count: number; lastDay: string | null };
}

const STORAGE_KEY = 'sonasild/progress/v1';

const emptyProgress = (): ProgressData => ({
  xp: 0,
  levels: {},
  review: [],
  streak: { count: 0, lastDay: null },
});

/** Kuupäev kujul YYYY-MM-DD kasutaja kohalikus ajas. */
const dayKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/**
 * Hoiab kasutaja edenemist: XP, tähed, kordamisnimekiri ja päevade seeria.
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

  getStars(levelId: number): number {
    return this.data.levels[levelId]?.stars ?? 0;
  }

  isCompleted(levelId: number): boolean {
    return this.getStars(levelId) > 0;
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

  /** Salvestab taseme tulemuse (parim tulemus jääb alles). */
  completeLevel(levelId: number, stars: number, accuracy: number): void {
    const previous = this.data.levels[levelId];
    this.data.levels[levelId] = {
      stars: Math.max(previous?.stars ?? 0, stars),
      bestAccuracy: Math.max(previous?.bestAccuracy ?? 0, accuracy),
    };
    this.save();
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
