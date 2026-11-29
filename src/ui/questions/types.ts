export interface AnswerOutcome {
  correct: boolean;
  /** Lisasisu tagasiside paneelis (nt õige lause koos 🔊 nupuga). */
  reveal?: HTMLElement;
}

export interface QuestionContext {
  onAnswer: (outcome: AnswerOutcome) => void;
}
