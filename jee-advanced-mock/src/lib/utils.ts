import { TestResult, UserAnswer, Paper, Subject } from "@/types";

export function calculateResult(
  paper: Paper,
  answers: UserAnswer[],
  timeTaken: number
): TestResult {
  let scoredMarks = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  const subjectWise: Record<Subject, { scored: number; total: number }> = {
    Physics: { scored: 0, total: 0 },
    Chemistry: { scored: 0, total: 0 },
    Mathematics: { scored: 0, total: 0 },
  };

  answers.forEach((ua) => {
    const question = paper.questions.find((q) => q.id === ua.questionId);
    if (!question) return;

    subjectWise[question.subject].total += question.marks;

    if (ua.status === "not-visited" || ua.status === "not-answered" || !ua.answer || (Array.isArray(ua.answer) && ua.answer.length === 0)) {
      unattemptedCount++;
      return;
    }

    const isCorrect = checkAnswer(question.correctAnswer, ua.answer, question.type);

    if (isCorrect) {
      scoredMarks += question.marks;
      subjectWise[question.subject].scored += question.marks;
      correctCount++;
    } else {
      scoredMarks += question.negativeMarks;
      subjectWise[question.subject].scored += question.negativeMarks;
      incorrectCount++;
    }
  });

  return {
    paperId: paper.id,
    totalMarks: paper.totalMarks,
    scoredMarks: Math.round(scoredMarks * 100) / 100,
    correctCount,
    incorrectCount,
    unattemptedCount,
    subjectWise,
    answers,
    completedAt: Date.now(),
    timeTaken,
  };
}

function checkAnswer(
  correct: string | string[],
  user: string | string[],
  type: string
): boolean {
  if (type === "multiple") {
    const cArr = Array.isArray(correct) ? correct : [correct];
    const uArr = Array.isArray(user) ? user : [user];
    const cSet = new Set(cArr.map((s) => s.trim()));
    const uSet = new Set(uArr.map((s) => s.trim()));
    if (cSet.size !== uSet.size) return false;
    for (const val of cSet) {
      if (!uSet.has(val)) return false;
    }
    return true;
  }

  const cStr = String(correct).trim().toLowerCase();
  const uStr = String(user).trim().toLowerCase();

  // For numerical, allow small tolerance
  if (type === "numerical") {
    const cNum = parseFloat(cStr);
    const uNum = parseFloat(uStr);
    if (!isNaN(cNum) && !isNaN(uNum)) {
      return Math.abs(cNum - uNum) < 0.01;
    }
  }

  return cStr === uStr;
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const parts: string[] = [];
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  parts.push(`${s}s`);
  return parts.join(" ");
}
