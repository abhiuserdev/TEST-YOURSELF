"use client";

import { useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { Paper, TestResult, UserAnswer } from "@/types";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
  BookOpen,
} from "lucide-react";

interface SolutionsPageClientProps {
  paper: Paper;
}

export default function SolutionsPageClient({ paper }: SolutionsPageClientProps) {
  const searchParams = useSearchParams();
  const resultKey = searchParams.get("result");
  const [result, setResult] = useState<TestResult | null>(null);
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<"all" | "correct" | "incorrect" | "unattempted">("all");

  useEffect(() => {
    if (resultKey) {
      const data = localStorage.getItem(resultKey);
      if (data) setResult(JSON.parse(data));
    }
  }, [resultKey]);

  const getUserAnswer = (qId: string): UserAnswer | undefined => {
    return result?.answers.find((a) => a.questionId === qId);
  };

  const checkCorrect = (qId: string, correctAnswer: string | string[], type: string): boolean | null => {
    const ua = getUserAnswer(qId);
    if (!ua || !ua.answer || (Array.isArray(ua.answer) && ua.answer.length === 0)) return null;
    if (type === "multiple") {
      const cArr = Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer];
      const uArr = Array.isArray(ua.answer) ? ua.answer : [ua.answer];
      const cSet = new Set(cArr.map((s) => s.trim()));
      const uSet = new Set(uArr.map((s) => s.trim()));
      if (cSet.size !== uSet.size) return false;
      for (const val of cSet) if (!uSet.has(val)) return false;
      return true;
    }
    const cStr = String(correctAnswer).trim().toLowerCase();
    const uStr = String(ua.answer).trim().toLowerCase();
    if (type === "numerical") {
      const cNum = parseFloat(cStr);
      const uNum = parseFloat(uStr);
      if (!isNaN(cNum) && !isNaN(uNum)) return Math.abs(cNum - uNum) < 0.01;
    }
    return cStr === uStr;
  };

  const filteredQuestions = paper.questions.filter((q) => {
    if (filter === "all") return true;
    const status = checkCorrect(q.id, q.correctAnswer, q.type);
    if (filter === "correct") return status === true;
    if (filter === "incorrect") return status === false;
    if (filter === "unattempted") return status === null;
    return true;
  });

  const toggleExpand = (qId: string) => {
    setExpandedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const getSubjectColor = (subject: string) => {
    switch (subject) {
      case "Physics": return "bg-blue-50 text-blue-700 border-blue-200";
      case "Chemistry": return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Mathematics": return "bg-purple-50 text-purple-700 border-purple-200";
      default: return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href={result ? `/results?key=${resultKey}` : "/"}
        className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        {result ? "Back to results" : "Back to home"}
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">{paper.title}</h1>
        <p className="text-slate-600 mt-1">Detailed Solutions</p>
      </div>

      {result && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-slate-700 mr-2">Filter:</span>
          {(["all", "correct", "incorrect", "unattempted"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition ${
                filter === f
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-4">
        {filteredQuestions.map((q, idx) => {
          const isExpanded = expandedQuestions.has(q.id);
          const status = result ? checkCorrect(q.id, q.correctAnswer, q.type) : null;
          const userAns = getUserAnswer(q.id);

          return (
            <div
              key={q.id}
              className={`bg-white rounded-xl border transition overflow-hidden ${
                status === true
                  ? "border-emerald-200"
                  : status === false
                  ? "border-red-200"
                  : "border-slate-200"
              }`}
            >
              <button
                onClick={() => toggleExpand(q.id)}
                className="w-full text-left p-5 flex items-start gap-4"
              >
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm font-bold">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${getSubjectColor(q.subject)}`}>
                      {q.subject}
                    </span>
                    <span className="text-xs text-slate-500">
                      {q.type === "single" ? "Single Correct" : q.type === "multiple" ? "Multiple Correct" : q.type === "integer" ? "Integer" : "Numerical"}
                    </span>
                    {status !== null && (
                      <span className="ml-auto">
                        {status === true ? (
                          <CheckCircle className="w-5 h-5 text-emerald-500" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500" />
                        )}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-800 font-medium line-clamp-2">{q.question}</p>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-slate-400 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />
                )}
              </button>

              {isExpanded && (
                <div className="px-5 pb-5 border-t border-slate-100 pt-4">
                  <div className="mb-4">
                    <p className="text-slate-800 font-medium mb-3">{q.question}</p>
                    {q.options && (
                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => {
                          const letter = String.fromCharCode(65 + oIdx);
                          const isCorrect =
                            q.type === "multiple"
                              ? Array.isArray(q.correctAnswer) && q.correctAnswer.includes(opt)
                              : q.correctAnswer === opt;
                          const isSelected = userAns?.answer === opt || (Array.isArray(userAns?.answer) && userAns.answer.includes(opt));

                          return (
                            <div
                              key={oIdx}
                              className={`flex items-center gap-3 p-3 rounded-lg border ${
                                isCorrect
                                  ? "border-emerald-300 bg-emerald-50"
                                  : isSelected && !isCorrect
                                  ? "border-red-300 bg-red-50"
                                  : "border-slate-200 bg-white"
                              }`}
                            >
                              <span
                                className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold ${
                                  isCorrect
                                    ? "bg-emerald-500 text-white"
                                    : isSelected && !isCorrect
                                    ? "bg-red-500 text-white"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {letter}
                              </span>
                              <span className="text-sm text-slate-700">{opt}</span>
                              {isCorrect && (
                                <CheckCircle className="w-4 h-4 text-emerald-500 ml-auto" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    {!q.options && (
                      <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <p className="text-sm text-slate-600">
                          <strong>Correct Answer:</strong>{" "}
                          <span className="text-emerald-700 font-semibold">
                            {Array.isArray(q.correctAnswer) ? q.correctAnswer.join(", ") : q.correctAnswer}
                          </span>
                        </p>
                        {userAns?.answer && (
                          <p className="text-sm text-slate-600 mt-1">
                            <strong>Your Answer:</strong>{" "}
                            <span className={status === true ? "text-emerald-700 font-semibold" : "text-red-700 font-semibold"}>
                              {Array.isArray(userAns.answer) ? userAns.answer.join(", ") : userAns.answer}
                            </span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
                    <h4 className="text-sm font-bold text-amber-800 mb-2 flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      Solution
                    </h4>
                    <p className="text-sm text-amber-900 leading-relaxed">{q.solution}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
