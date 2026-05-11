"use client";

import { papers, getAllYears } from "@/data/papers";
import PaperCard from "@/components/PaperCard";
import { useState } from "react";
import { BookOpen, Filter, GraduationCap, Lightbulb } from "lucide-react";

export default function Home() {
  const years = getAllYears();
  const [selectedYear, setSelectedYear] = useState<number | "all">("all");

  const filteredPapers =
    selectedYear === "all"
      ? papers
      : papers.filter((p) => p.year === selectedYear);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-slate-900 text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-sm font-medium">
                JEE Advanced Preparation
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Master JEE Advanced with
              <span className="text-amber-400"> Previous Year Papers</span>
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed mb-8">
              Practice timed mock tests from JEE Advanced 2013-2024. Get instant
              feedback, detailed solutions, and track your progress across Physics,
              Chemistry, and Mathematics.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="#papers"
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-6 py-3 rounded-xl transition"
              >
                <BookOpen className="w-5 h-5" />
                Start Practicing
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid sm:grid-cols-3 gap-6 mb-12">
          <FeatureCard
            icon={<GraduationCap className="w-6 h-6" />}
            title="24 Previous Papers"
            description="Complete collection of JEE Advanced Paper 1 & Paper 2 from 2013 to 2024."
          />
          <FeatureCard
            icon={<Lightbulb className="w-6 h-6" />}
            title="Detailed Solutions"
            description="Step-by-step solutions for every question with concept explanations."
          />
          <FeatureCard
            icon={<Filter className="w-6 h-6" />}
            title="Timed Mock Tests"
            description="Simulate real exam conditions with customizable time limits."
          />
        </div>

        {/* Filter */}
        <div id="papers" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Previous Year Papers</h2>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
            <button
              onClick={() => setSelectedYear("all")}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                selectedYear === "all"
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              All Years
            </button>
            {years.map((year) => (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                  selectedYear === year
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {year}
              </button>
            ))}
          </div>
        </div>

        {/* Papers Grid */}
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredPapers.map((paper) => (
            <PaperCard key={paper.id} paper={paper} />
          ))}
        </div>

        {filteredPapers.length === 0 && (
          <div className="text-center py-16 text-slate-500">
            No papers found for the selected filter.
          </div>
        )}
      </div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-md transition">
      <div className="w-12 h-12 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
    </div>
  );
}
