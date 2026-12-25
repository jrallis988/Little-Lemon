import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { SocialProof } from "@/components/SocialProof";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn how Morgan Bright academic software helps educators diagnose learning hurdles, adapt instruction, and monitor progress.",
};

const principles = [
  {
    title: "Our mission",
    body: "Give teachers a clearer way to find why a student is stuck, try another instructional path, and see whether it worked.",
  },
  {
    title: "Our vision",
    body: "Classrooms where learning differences are treated as useful information, not as a reason to guess the next lesson.",
  },
  {
    title: "Our commitment",
    body: "Keep the product focused on intervention work. Teachers stay in control of grouping, pacing, and the final instructional decision.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Morgan Bright"
        title="Software with a clear classroom job."
        description="Morgan Bright exists to help educators identify learning hurdles, personalize instruction, and prove progress."
        actions={
          <>
            <Link href="/features" className="btn-primary">
              Explore features
            </Link>
            <Link href="/faq" className="btn-outline">
              Read the FAQ
            </Link>
          </>
        }
      />

      <section className="bg-white">
        <div className="mx-auto grid max-w-site gap-6 px-5 py-16 sm:px-8 md:grid-cols-3">
          {principles.map((item) => (
            <div key={item.title} className="rounded bg-paper-warm p-6">
              <h2 className="text-xl font-bold text-navy">{item.title}</h2>
              <p className="mt-3 text-base leading-relaxed text-mute">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-paper-warm">
        <div className="mx-auto grid max-w-site items-center gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-navy">
              Built around intervention, not a content library.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-mute">
              Broad libraries leave teachers to invent the process. Morgan
              Bright is narrower on purpose: diagnose the barrier, adapt the
              lesson path, and monitor what works.
            </p>
            {site.portfolio ? (
              <p className="mt-4 text-sm leading-relaxed text-mute">
                {site.portfolioNote}
              </p>
            ) : null}
            <ul className="mt-6 space-y-3 text-base text-ink-soft">
              <li>Designed for classroom intervention and daily teaching decisions</li>
              <li>Useful for one teacher, a campus team, or a district rollout</li>
              <li>Learning-style differences treated as instructional inputs</li>
            </ul>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded">
            <Image
              src="/images/mission.jpg"
              alt="Students engaged in collaborative classroom learning"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      <SocialProof />
    </>
  );
}
