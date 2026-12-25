import type { Metadata } from "next";
import Link from "next/link";
import { FaqSection } from "@/components/FaqSection";
import { PageHero } from "@/components/PageHero";
import { productFaqs } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers about how Morgan Bright academic software works for teachers, schools, and districts.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="FAQ"
        title="How the platform works."
        description="Clear answers about diagnostics, adaptive lessons, progress monitoring, and who uses Morgan Bright."
        actions={
          <>
            <Link href="/features" className="btn-primary">
              Explore features
            </Link>
            <Link href="/plans" className="btn-outline">
              View plans
            </Link>
          </>
        }
      />
      <FaqSection faqs={productFaqs} className="bg-white" />
    </>
  );
}
