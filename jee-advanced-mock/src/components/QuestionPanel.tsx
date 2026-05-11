"use client";

import { Question, UserAnswer } from "@/types";
import { useState } from "react";

interface QuestionPanelProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  userAnswer?: UserAnswer;
  onAnswer: (answer: string | string[]) => void;
  onMark: () => void;
  onUnmark: () => void;
  onNext: () => void;
  onPrev: () => void;
  onClear: () => void;
}

export default function QuestionPanel({
  question,
  questionNumber,
  totalQuestions,
  userAnswer,
  onAnswer,
  onMark,
  onUnmark,
  onNext,
  onPrev,
  onClear,
}: QuestionPanelProps) {
  const [localAnswer, setLocalAnswer] = useState<string | string[]>(
    userAnswer?.answer ?? (question.type === "multiple" ? [] : "")
  );

  const isMarked = userAnswer?.status === "marked";

  const handleOptionSelect = (option: string) => {
    if (question.type === "single") {
      setLocalAnswer(option);
      onAnswer(option);
    } else if (question.type === "multiple") {
      const current = Array.isArray(localAnswer) ? localAnswer : [];
      const updated = current.includes(option)
        ? current.filter((o) => o !== option)
        : [...current, option];
      setLocalAnswer(updated);
      onAnswer(updated);
    }
  };

  const handleNumericalChange = (value: string) => {
    setLocalAnswer(value);
    onAnswer(value);
  };

  const getSubjectColor = (subject: string) => {
    switch (subject) {
      case "Physics":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Chemistry":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Mathematics":
        return "bg-purple-50 text-purple-700 border-purple-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 text-white font-bold text-sm">
            {questionNumber}
          </span>
          <div>
            <span
              className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold border ${getSubjectColor(
                question.subject
              )}`}
            >
              {question.subject}
            </span>
            <span className="ml-2 text-xs text-slate-500 font-medium">
              {question.type === "single"
                ? "Single Correct"
                : question.type === "multiple"
                ? "Multiple Correct"
                : question.type === "integer"
                ? "Integer Type"
                : "Numerical Value"}
            </span>
          </div>
        </div>
        <div className="text-sm font-semibold text-slate-700">
          +{question.marks} / {question.negativeMarks < 0 ? question.negativeMarks : "0"}
        </div>
      </div>

      {/* Question */}
      <div className="flex-1 overflow-y-auto pr-2">
        <div className="prose prose-slate max-w-none mb-6">
          <p className="text-base leading-relaxed text-slate-800 font-medium">
            {question.question}
          </p>
        </div>

        {/* Options or Input */}
        {question.type === "single" || question.type === "multiple" ? (
          <div className="space-y-2.5">
            {question.options?.map((option, idx) => {
              const letter = String.fromCharCode(65 + idx);
              const isSelected =
                question.type === "single"
                  ? localAnswer === option
                  : Array.isArray(localAnswer) && localAnswer.includes(option);

              return (
                <button
                  key={idx}
                  onClick={() => handleOptionSelect(option)}
                  className={`w-full text-left flex items-start gap-3 p-4 rounded-xl border-2 transition-all duration-150 ${
                    isSelected
                      ? "border-amber-400 bg-amber-50 shadow-sm"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold transition ${
                      isSelected
                        ? "bg-amber-500 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {question.type === "multiple" ? (
                      isSelected ? "✓" : letter
                    ) : (
                      letter
                    )}
                  </span>
                  <span className="text-sm text-slate-700 pt-0.5">{option}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Enter your answer:
            </label>
            <input
              type="text"
              value={typeof localAnswer === "string" ? localAnswer : ""}
              onChange={(e) => handleNumericalChange(e.target.value)}
              placeholder={question.type === "integer" ? "Enter integer value" : "Enter numerical value"}
              className="w-full max-w-xs px-4 py-3 rounded-lg border-2 border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none transition text-slate-800 font-medium"
            />
            <p className="text-xs text-slate-500 mt-2">
              {question.type === "integer"
                ? "Enter a whole number only."
                : "Enter your answer up to two decimal places if needed."}
            </p>
          </div>
        )}
      </div>

      {/* Action Bar */}
      <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={onPrev}
            disabled={questionNumber <= 1}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium text-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            ← Previous
          </button>
          <button
            onClick={onNext}
            disabled={questionNumber >= totalQuestions}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium text-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Next →
          </button>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              setLocalAnswer(question.type === "multiple" ? [] : "");
              onClear();
            }}
            className="px-4 py-2 rounded-lg text-slate-600 font-medium text-sm hover:bg-slate-100 transition"
          >
            Clear
          </button>
          {isMarked ? (
            <button
              onClick={onUnmark}
              className="px-4 py-2 rounded-lg bg-purple-100 text-purple-700 font-medium text-sm hover:bg-purple-200 transition"
            >
              Unmark
            </button>
          ) : (
            <button
              onClick={onMark}
              className="px-4 py-2 rounded-lg bg-purple-600 text-white font-medium text-sm hover:bg-purple-700 transition"
            >
              Mark for Review
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
