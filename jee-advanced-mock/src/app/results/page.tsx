"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { TestResult } from "@/types";
import { getPaperById } from "@/data/papers";
import Link from "next/link";
import { formatDuration } from "@/lib/utils";
import {
  Trophy,
  CheckCircle,
  XCircle,
  MinusCircle,
  Clock,
  Calendar,
  FileText,
  ArrowLeft,
  BarChart3,
  BookOpen,
} from "lucide-react";

export default function ResultsPage() {
  const searchParams = useSearchParams();
  const key = searchParams.get("key");
  const [result, setResult] = useState<TestResult | null>(null);
  const [allResults, setAllResults] = useState<{ key: string; result: TestResult }[]>([]);

  useEffect(() => {
    if (key) {
      const data = localStorage.getItem(key);
      if (data) {
        setResult(JSON.parse(data));
      }
    }

    // Load all results
    const list = JSON.parse(localStorage.getItem("results-list") || "[]") as string[];
    const loaded = list
      .map((k) => {
        const data = localStorage.getItem(k);
        return data ? { key: k, result: JSON.parse(data) as TestResult } : null;
      })
      .filter(Boolean) as { key: string; result: TestResult }[];
    setAllResults(loaded.reverse());
  }, [key]);

  if (key && result) {
    return <SingleResultView result={result} resultKey={key} />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Test Results</h1>
      <p className="text-slate-600 mb-8">
        Review your performance across all attempted mock tests.
      </p>

      {allResults.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <BarChart3 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-800 mb-2">No Results Yet</h2>
          <p className="text-slate-600 mb-6">Take a mock test to see your results here.</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-6 py-3 rounded-xl transition"
          >
            <BookOpen className="w-5 h-5" />
            Browse Papers
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {allResults.map(({ key: k, result: r }) => {
            const paper = getPaperById(r.paperId);
            return (
              <Link
                key={k}
                href={`/results?key=${k}`}
                className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md hover:border-amber-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {paper?.title || r.paperId}
                  </h3>
                  <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(r.completedAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatDuration(r.timeTaken)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-slate-900">
                      {r.scoredMarks}
                      <span className="text-sm font-normal text-slate-500">
                        /{r.totalMarks}
                      </span>
                    </p>
                    <p className="text-sm text-slate-500">
                      {((r.scoredMarks / r.totalMarks) * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold ${
                      r.scoredMarks / r.totalMarks >= 0.5
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {r.scoredMarks / r.totalMarks >= 0.5 ? (
                      <Trophy className="w-5 h-5" />
                    ) : (
                      <XCircle className="w-5 h-5" />
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SingleResultView({ result, resultKey }: { result: TestResult; resultKey: string }) {
  const paper = getPaperById(result.paperId);
  const percentage = (result.scoredMarks / result.totalMarks) * 100;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/results"
        className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to all results
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-8">
        <div className="bg-slate-900 text-white px-6 py-6">
          <h1 className="text-2xl font-bold">{paper?.title || result.paperId}</h1>
          <p className="text-slate-400 mt-1">
            Completed on {new Date(result.completedAt).toLocaleString()}
          </p>
        </div>

        <div className="p-6">
          {/* Score Overview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <ScoreCard
              icon={<Trophy className="w-5 h-5" />}
              label="Total Score"
              value={`${result.scoredMarks}/${result.totalMarks}`}
              color="text-amber-600 bg-amber-50"
            />
            <ScoreCard
              icon={<CheckCircle className="w-5 h-5" />}
              label="Correct"
              value={String(result.correctCount)}
              color="text-emerald-600 bg-emerald-50"
            />
            <ScoreCard
              icon={<XCircle className="w-5 h-5" />}
              label="Incorrect"
              value={String(result.incorrectCount)}
              color="text-red-600 bg-red-50"
            />
            <ScoreCard
              icon={<MinusCircle className="w-5 h-5" />}
              label="Unattempted"
              value={String(result.unattemptedCount)}
              color="text-slate-600 bg-slate-50"
            />
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-700">Overall Percentage</span>
              <span
                className={`text-sm font-bold ${
                  percentage >= 50 ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {percentage.toFixed(1)}%
              </span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  percentage >= 50 ? "bg-emerald-500" : "bg-red-500"
                }`}
                style={{ width: `${Math.max(0, Math.min(100, percentage))}%` }}
              />
            </div>
          </div>

          {/* Subject-wise Breakdown */}
          <h2 className="text-lg font-bold text-slate-900 mb-4">Subject-wise Analysis</h2>
          <div className="grid sm:grid-cols-3 gap-4 mb-8">
            {(["Physics", "Chemistry", "Mathematics"] as const).map((subject) => {
              const data = result.subjectWise[subject];
              const subjPercentage = data.total > 0 ? (data.scored / data.total) * 100 : 0;
              return (
                <div
                  key={subject}
                  className="bg-slate-50 rounded-xl p-4 border border-slate-100"
                >
                  <h3 className="font-semibold text-slate-800 mb-2">{subject}</h3>
                  <p className="text-2xl font-bold text-slate-900 mb-1">
                    {data.scored}
                    <span className="text-sm font-normal text-slate-500">/{data.total}</span>
                  </p>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        subjPercentage >= 50 ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                      style={{ width: `${Math.max(0, Math.min(100, subjPercentage))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/solutions/${result.paperId}?result=${resultKey}`}
              className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-6 py-3 rounded-xl transition"
            >
              <FileText className="w-5 h-5" />
              View Solutions
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold px-6 py-3 rounded-xl transition"
            >
              <BookOpen className="w-5 h-5" />
              Take Another Test
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScoreCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-100 p-4 text-center">
      <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg ${color} mb-2`}>
        {icon}
      </div>
      <p className="text-xl font-bold text-slate-900">{value}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </div>
  );
}
