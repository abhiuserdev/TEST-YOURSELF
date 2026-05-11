import { papers, getPaperById } from "@/data/papers";
import SolutionsPageClient from "./SolutionsPageClient";

export function generateStaticParams() {
  return papers.map((paper) => ({
    paperId: paper.id,
  }));
}

export default function SolutionsPage({ params }: { params: { paperId: string } }) {
  const paper = getPaperById(params.paperId);

  if (!paper) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-4">Paper Not Found</h1>
        <p className="text-slate-600">The requested paper does not exist.</p>
      </div>
    );
  }

  return <SolutionsPageClient paper={paper} />;
}
