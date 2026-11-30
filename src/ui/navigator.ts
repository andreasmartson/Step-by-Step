import type { Level } from '../models/level';
import type { VerbDrillMode } from '../models/verb';
import type { SessionSummary } from '../services/gameSession';

/** Ekraanide vahel liikumine. Ekraanid teavad ainult seda liidest, mitte App klassi ennast. */
export interface Navigator {
  showHome(): void;
  showLesson(level: Level): void;
  startLevel(level: Level): void;
  startReview(): void;
  showResult(level: Level | null, summary: SessionSummary): void;
  /** Lisaõpe „Go · Went · Gone“ – vaba harjutamine ilma edenemiseta. */
  showVerbs(): void;
  showVerbTable(): void;
  startVerbDrill(mode: VerbDrillMode): void;
}
