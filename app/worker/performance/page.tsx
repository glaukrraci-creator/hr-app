"use client";

import { useEffect, useState } from "react";
import { Star as StarIcon } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StarRating from "@/components/StarRating";
import { useLanguage } from "@/components/LanguageProvider";

type Review = { id: number; review_period: string; rating: number; strengths: string | null; improvements: string | null; reviewer_name: string | null };

export default function WorkerPerformancePage() {
  const { t } = useLanguage();
  const [reviews, setReviews] = useState<Review[]>([]);
  useEffect(() => { fetch("/api/performance").then((r) => r.json()).then((d) => setReviews(d.reviews || [])); }, []);

  return (
    <div>
      <PageHeader title={t("performance.myTitle")} subtitle={t("performance.mySubtitle")} />
      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r.id} className="card p-5">
            <div className="flex items-start justify-between mb-2">
              <p className="font-medium">{r.review_period}</p>
              <StarRating rating={r.rating} />
            </div>
            {r.strengths && <p className="text-sm mt-2"><span className="font-medium">{t("performance.strengths")}: </span>{r.strengths}</p>}
            {r.improvements && <p className="text-sm mt-1"><span className="font-medium">{t("performance.improvements")}: </span>{r.improvements}</p>}
            {r.reviewer_name && <p className="text-xs text-[var(--ink-soft)] mt-2">{r.reviewer_name}</p>}
          </div>
        ))}
        {reviews.length === 0 && <div className="card p-10 text-center text-[var(--ink-soft)] text-sm"><StarIcon className="mx-auto mb-2" size={22} />{t("performance.empty")}</div>}
      </div>
    </div>
  );
}
