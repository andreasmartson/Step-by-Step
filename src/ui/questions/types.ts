export interface AnswerOutcome {
  correct: boolean;
  /**
   * Õige lahendus (nt õige lause koos 🔊 nupuga).
   * Õige vastuse korral näidatakse kohe, vale vastuse korral alles siis,
   * kui õppija vajutab „Näita vastust“.
   */
  solution?: HTMLElement;
  /** Lahendati, aga mitte vigadeta (nt paaride leidmisel oli vahepeal vale paar). */
  imperfect?: boolean;
}

export interface QuestionContext {
  onAnswer: (outcome: AnswerOutcome) => void;
}
