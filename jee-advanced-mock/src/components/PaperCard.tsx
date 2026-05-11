"use client";

import { Paper } from "@/types";
import Link from "next/link";
import { Clock, FileQuestion, Award, ChevronRight } from "lucide-react";

interface PaperCardProps {
  paper: Paper;
}

export default function PaperCard({ paper }: PaperCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-amber-300 transition-all duration-200 overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{paper.title}</h3>
            <p className="text-sm text-slate-500 mt-0.5">JEE Advanced Previous Year Paper</p>
          </div>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              paper.paperNumber === 1
                ? "bg-blue-50 text-blue-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            Paper {paper.paperNumber}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <Stat icon={<FileQuestion className="w-4 h-4" />} value={`${paper.totalQuestions}`} label="Questions" />
          <Stat icon={<Award className="w-4 h-4" />} value={`${paper.totalMarks}`} label="Marks" />
          <Stat icon={<Clock className="w-4 h-4" />} value={`${paper.duration}`} label="Minutes" />
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {paper.subjects.map((subj) => (
            <span
              key={subj}
              className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-600"
            >
              {subj}
            </span>
          ))}
        </div>

        <div className="flex gap-2">
          <Link
            href={`/test/${paper.id}`}
            className="flex-1 flex items-center justify-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 px-4 rounded-lg transition text-sm"
          >
            Take Test
            <ChevronRight className="w-4 h-4" />
          </Link>
          <Link
            href={`/solutions/${paper.id}`}
            className="flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 px-4 rounded-lg transition text-sm"
          >
            Solutions
          </Link>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="flex flex-col items-center p-2 rounded-lg bg-slate-50">
      <span className="text-slate-400 mb-1">{icon}</span>
      <span className="text-base font-bold text-slate-800">{value}</span>
      <span className="text-xs text-slate-500">{label}</span>
    </div>
  );
}
