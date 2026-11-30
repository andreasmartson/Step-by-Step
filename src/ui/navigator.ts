import type { Level } from '../models/level';
import type { VerbDrillMode } from '../models/verb';
import type { ResultInfo } from './screens/result';

/** Ekraanide vahel liikumine. Ekraanid teavad ainult seda liidest, mitte App klassi ennast. */
export interface Navigator {
  showHome(): void;
  /** Taseme ülevaade: kolm osa (Tutvu → Harjuta → Kasuta). */
  showLevel(level: Level): void;
  /** Osa õppekaart. `partIndex` algab 0-st. */
  showLesson(level: Level, partIndex: number): void;
  startPart(level: Level, partIndex: number): void;
  startReview(): void;
  showResult(result: ResultInfo): void;
  /** Lisaõpe „Go · Went · Gone“ – vaba harjutamine ilma edenemiseta. */
  showVerbs(): void;
  showVerbTable(): void;
  startVerbDrill(mode: VerbDrillMode): void;
}
