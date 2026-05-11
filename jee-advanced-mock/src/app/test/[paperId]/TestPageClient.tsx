"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback, useRef } from "react";
import { Paper } from "@/types";
import { UserAnswer } from "@/types";
import { calculateResult } from "@/lib/utils";
import QuestionPanel from "@/components/QuestionPanel";
import NavigationPanel from "@/components/NavigationPanel";
import Timer from "@/components/Timer";
import { AlertTriangle, CheckCircle } from "lucide-react";

interface TestPageClientProps {
  paper: Paper;
}

export default function TestPageClient({ paper }: TestPageClientProps) {
  const router = useRouter();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [testExpired, setTestExpired] = useState(false);
  const [timeTaken, setTimeTaken] = useState(0);
  const startTimeRef = useRef<number>(Date.now());
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const initialAnswers: UserAnswer[] = paper.questions.map((q) => ({
      questionId: q.id,
      answer: q.type === "multiple" ? [] : "",
      status: "not-visited",
      timeSpent: 0,
    }));
    setAnswers(initialAnswers);
    setCurrentIndex(0);
    startTimeRef.current = Date.now();

    timerIntervalRef.current = setInterval(() => {
      setTimeTaken(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [paper]);

  useEffect(() => {
    setAnswers((prev) => {
      const updated = [...prev];
      const current = updated[currentIndex];
      if (current && current.status === "not-visited") {
        updated[currentIndex] = { ...current, status: "not-answered" };
      }
      return updated;
    });
  }, [currentIndex, paper]);

  const handleAnswer = useCallback((answer: string | string[]) => {
    setAnswers((prev) => {
      const updated = [...prev];
      const hasValue = Array.isArray(answer) ? answer.length > 0 : answer.trim() !== "";
      updated[currentIndex] = {
        ...updated[currentIndex],
        answer,
        status: hasValue ? "answered" : "not-answered",
      };
      return updated;
    });
  }, [currentIndex]);

  const handleMark = useCallback(() => {
    setAnswers((prev) => {
      const updated = [...prev];
      updated[currentIndex] = { ...updated[currentIndex], status: "marked" };
      return updated;
    });
  }, [currentIndex]);

  const handleUnmark = useCallback(() => {
    setAnswers((prev) => {
      const updated = [...prev];
      const hasValue = Array.isArray(updated[currentIndex].answer)
        ? updated[currentIndex].answer.length > 0
        : updated[currentIndex].answer.trim() !== "";
      updated[currentIndex] = {
        ...updated[currentIndex],
        status: hasValue ? "answered" : "not-answered",
      };
      return updated;
    });
  }, [currentIndex]);

  const handleClear = useCallback(() => {
    setAnswers((prev) => {
      const updated = [...prev];
      const qType = paper?.questions[currentIndex]?.type;
      updated[currentIndex] = {
        ...updated[currentIndex],
        answer: qType === "multiple" ? [] : "",
        status: "not-answered",
      };
      return updated;
    });
  }, [currentIndex, paper]);

  const handleSubmit = useCallback(() => {
    if (!paper) return;
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    const result = calculateResult(paper, answers, timeTaken);
    const key = `result-${paper.id}-${Date.now()}`;
    localStorage.setItem(key, JSON.stringify(result));
    const resultsList = JSON.parse(localStorage.getItem("results-list") || "[]");
    resultsList.push(key);
    localStorage.setItem("results-list", JSON.stringify(resultsList));
    router.push(`/results?key=${key}`);
  }, [paper, answers, timeTaken, router]);

  const handleExpire = useCallback(() => {
    setTestExpired(true);
    handleSubmit();
  }, [handleSubmit]);

  const currentQuestion = paper.questions[currentIndex];
  const currentAnswer = answers[currentIndex];

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col">
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-sm font-bold text-slate-900">{paper.title}</h1>
          <p className="text-xs text-slate-500">
            Question {currentIndex + 1} of {paper.totalQuestions}
          </p>
        </div>
        <Timer
          durationMinutes={paper.duration}
          onExpire={handleExpire}
          isPaused={showSubmitConfirm}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <QuestionPanel
            question={currentQuestion}
            questionNumber={currentIndex + 1}
            totalQuestions={paper.totalQuestions}
            userAnswer={currentAnswer}
            onAnswer={handleAnswer}
            onMark={handleMark}
            onUnmark={handleUnmark}
            onNext={() => setCurrentIndex((i) => Math.min(i + 1, paper.totalQuestions - 1))}
            onPrev={() => setCurrentIndex((i) => Math.max(i - 1, 0))}
            onClear={handleClear}
          />
        </div>

        <div className="lg:w-72 p-4 sm:p-6 bg-slate-50 border-l border-slate-200 overflow-y-auto">
          <NavigationPanel
            questions={paper.questions}
            currentIndex={currentIndex}
            userAnswers={answers}
            onNavigate={setCurrentIndex}
            onSubmit={() => setShowSubmitConfirm(true)}
          />
        </div>
      </div>

      {/* Submit Confirmation */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-amber-500" />
              <h2 className="text-xl font-bold text-slate-900">Submit Test?</h2>
            </div>
            <div className="space-y-2 mb-6">
              <p className="text-slate-600">
                You have answered{" "}
                <strong className="text-slate-900">
                  {answers.filter((a) => a.status === "answered").length}
                </strong>{" "}
                out of{" "}
                <strong className="text-slate-900">{paper.totalQuestions}</strong>{" "}
                questions.
              </p>
              <p className="text-slate-600">
                <strong className="text-slate-900">
                  {answers.filter((a) => a.status === "not-visited" || a.status === "not-answered").length}
                </strong>{" "}
                questions are still unattempted.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowSubmitConfirm(false)}
                className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 px-4 py-2.5 rounded-lg bg-amber-500 text-white font-medium hover:bg-amber-600 transition"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Test Expired Modal */}
      {testExpired && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 text-center">
            <CheckCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">Time&apos;s Up!</h2>
            <p className="text-slate-600 mb-6">
              The test time has expired. Your answers are being submitted automatically.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
