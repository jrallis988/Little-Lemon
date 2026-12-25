import type { Metadata } from "next";
import Link from "next/link";
import { CurriculumCard } from "@/components/CurriculumCard";
import { PageHero } from "@/components/PageHero";
import { ProductPreview } from "@/components/ProductPreview";
import { features } from "@/lib/site";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore Morgan Bright platform features: diagnostics, adaptive instruction modules, and progress monitoring dashboards.",
};

export default function FeaturesPage() {
  return (
    <>
      <PageHero
        eyebrow="Platform features"
        title="Tools for diagnosing, adapting, and tracking learning."
        description="Morgan Bright combines diagnostics, adaptive lessons, and progress monitoring so teachers can intervene with clarity."
        actions={
          <>
            <Link href="/#how-it-works" className="btn-primary">
              See how it works
            </Link>
            <Link href="/about" className="btn-outline">
              About the platform
            </Link>
          </>
        }
      />

      <section className="bg-white">
        <div className="mx-auto grid max-w-site items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2">
          <div>
            <p className="section-label">Inside the product</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy">
              A teacher workspace built around the next instructional decision.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-mute">
              Screen a class, see who needs another pathway, assign a module,
              and check mastery—without leaving the same dashboard.
            </p>
          </div>
          <ProductPreview />
        </div>
      </section>

      <section className="bg-paper-warm">
        <div className="mx-auto max-w-site px-5 py-16 sm:px-8 sm:py-24">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <CurriculumCard
                key={feature.title}
                title={feature.title}
                description={feature.description}
                kind="feature"
                eyebrow="Platform"
                items={[...feature.items]}
                imageSrc={feature.imageSrc}
                imageAlt={feature.imageAlt}
                href="/faq"
                ctaLabel="Read platform FAQ"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-site px-5 py-16 sm:px-8 sm:py-20">
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-navy">
            Built for the daily work of teaching and intervention.
          </h2>
          <dl className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                term: "Diagnose",
                definition:
                  "Screen for skill gaps and learning-style mismatches before assigning the next lesson.",
              },
              {
                term: "Adapt",
                definition:
                  "Launch multi-pathway modules that give students another route into the same concept.",
              },
              {
                term: "Monitor",
                definition:
                  "Use dashboards and reports to regroup, reteach, and communicate progress clearly.",
              },
            ].map((item) => (
              <div key={item.term} className="rounded bg-paper-warm p-6">
                <dt className="text-xl font-bold text-navy">{item.term}</dt>
                <dd className="mt-2 text-base leading-relaxed text-mute">
                  {item.definition}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
