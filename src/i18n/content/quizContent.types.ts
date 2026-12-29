export interface QuizEnglishContent {
  /** Category tag shown above the question card. */
  header: string;
  /** English sentence meaning (the former Chinese sentence meaning). */
  meaning: string;
  /** Situation note shown above the question card. */
  situation: string;
  /** Red-pen explanation, including ①/② sections, shown after answering. */
  explanation: string;
}
