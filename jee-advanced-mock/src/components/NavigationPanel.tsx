"use client";

import { Question, UserAnswer } from "@/types";

interface NavigationPanelProps {
  questions: Question[];
  currentIndex: number;
  userAnswers: UserAnswer[];
  onNavigate: (index: number) => void;
  onSubmit: () => void;
}

export default function NavigationPanel({
  questions,
  currentIndex,
  userAnswers,
  onNavigate,
  onSubmit,
}: NavigationPanelProps) {
  const getStatus = (questionId: string): UserAnswer["status"] => {
    const ans = userAnswers.find((a) => a.questionId === questionId);
    return ans?.status ?? "not-visited";
  };

  const getStatusStyle = (status: UserAnswer["status"], isActive: boolean) => {
    if (isActive) return "ring-2 ring-offset-2 ring-amber-400 bg-amber-500 text-white";
    switch (status) {
      case "answered":
        return "bg-emerald-500 text-white";
      case "marked":
        return "bg-purple-500 text-white";
      case "not-answered":
        return "bg-red-400 text-white";
      case "not-visited":
      default:
        return "bg-slate-100 text-slate-600 hover:bg-slate-200";
    }
  };

  const stats = {
    answered: userAnswers.filter((a) => a.status === "answered").length,
    marked: userAnswers.filter((a) => a.status === "marked").length,
    notAnswered: userAnswers.filter((a) => a.status === "not-answered").length,
    notVisited: questions.length - userAnswers.filter((a) => a.status !== "not-visited").length,
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col h-full">
      <h3 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wide">
        Question Palette
      </h3>

      <div className="grid grid-cols-5 gap-1.5 mb-4">
        {questions.map((q, idx) => (
          <button
            key={q.id}
            onClick={() => onNavigate(idx)}
            className={`w-full aspect-square rounded-lg text-xs font-bold flex items-center justify-center transition ${getStatusStyle(
              getStatus(q.id),
              idx === currentIndex
            )}`}
          >
            {idx + 1}
          </button>
        ))}
      </div>

      <div className="space-y-2 mb-4 text-xs">
        <Legend color="bg-emerald-500" label={`Answered (${stats.answered})`} />
        <Legend color="bg-purple-500" label={`Marked for Review (${stats.marked})`} />
        <Legend color="bg-red-400" label={`Not Answered (${stats.notAnswered})`} />
        <Legend color="bg-slate-100" label={`Not Visited (${stats.notVisited})`} />
      </div>

      <div className="mt-auto pt-4 border-t border-slate-200">
        <button
          onClick={onSubmit}
          className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition text-sm"
        >
          Submit Test
        </button>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`w-3 h-3 rounded-sm ${color}`} />
      <span className="text-slate-600">{label}</span>
    </div>
  );
}
