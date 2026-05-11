export type Subject = "Physics" | "Chemistry" | "Mathematics";

export type QuestionType = "single" | "multiple" | "integer" | "numerical";

export interface Question {
  id: string;
  subject: Subject;
  type: QuestionType;
  question: string;
  options?: string[];
  correctAnswer: string | string[];
  solution: string;
  marks: number;
  negativeMarks: number;
}

export interface Paper {
  id: string;
  year: number;
  paperNumber: 1 | 2;
  title: string;
  totalQuestions: number;
  totalMarks: number;
  duration: number; // in minutes
  subjects: Subject[];
  questions: Question[];
}

export interface UserAnswer {
  questionId: string;
  answer: string | string[];
  status: "answered" | "marked" | "not-visited" | "not-answered";
  timeSpent: number; // in seconds
}

export interface TestSession {
  paperId: string;
  startTime: number;
  endTime?: number;
  answers: UserAnswer[];
  timeLimit: number;
}

export interface TestResult {
  paperId: string;
  totalMarks: number;
  scoredMarks: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  subjectWise: Record<Subject, { scored: number; total: number }>;
  answers: UserAnswer[];
  completedAt: number;
  timeTaken: number;
}
