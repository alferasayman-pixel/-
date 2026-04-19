export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number; // Index of the correct option
  explanation: string;
}

export interface Level {
  id: number;
  title: string;
  description: string;
  questions: Question[];
  color: string;
  bgColor: string;
}
