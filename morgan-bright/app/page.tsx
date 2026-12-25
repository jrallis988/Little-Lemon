import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/Hero";
import { AudiencePathways } from "@/components/AudiencePathways";
import { CurriculumCard } from "@/components/CurriculumCard";
import { SocialProof } from "@/components/SocialProof";
import { FaqSection } from "@/components/FaqSection";
import { capabilities, features as siteFeatures, productFaqs } from "@/lib/site";

const workflowSteps = [
  {
    step: "01",
    title: "Diagnose",
    body: "Screen for skill gaps and learning-style mismatches so the next lesson starts from evidence.",
  },
  {
    step: "02",
    title: "Adapt",
    body: "Assign a module that teaches the same skill through a different pathway.",
  },
  {
    step: "03",
    title: "Monitor",
    body: "Watch mastery, regroup students, and share a clear picture with families and support teams.",
  },
];

export default function HomePage() {
  return (
    <>
      <Hero />

      <section className="border-b border-line bg-white">
        <div className="mx-auto grid max-w-site grid-cols-2 gap-3 px-5 py-5 text-center text-sm font-semibold text-navy sm:grid-cols-3 sm:px-8 lg:grid-cols-6">
          {capabilities.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="bg-paper-warm">
        <div className="mx-auto max-w-site px-5 py-16 sm:px-8 sm:py-24">
          <p className="section-label">How it works</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-navy text-balance sm:text-4xl">
            A classroom workflow teachers can follow every week.
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-mute">
            Morgan Bright is built around the work of intervention: find the
            barrier, try another path, and check whether the student moved.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {workflowSteps.map((item) => (
              <div key={item.step} className="rounded bg-white p-6 shadow-card">
                <p className="text-sm font-bold text-accent">{item.step}</p>
                <h3 className="mt-2 text-xl font-bold text-navy">{item.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-mute">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AudiencePathways />

      <section id="features" className="bg-white">
        <div className="mx-auto max-w-site px-5 py-16 sm:px-8 sm:py-24">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="section-label">Platform features</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy text-balance sm:text-4xl">
                The tools teachers use when one approach is not enough.
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-mute">
                Diagnostics, adaptive lessons, and progress monitoring live in
                one product—so the next instructional decision is easier to make.
              </p>
            </div>
            <Link href="/features" className="btn-outline shrink-0 self-start">
              View all features
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {siteFeatures.map((card) => (
              <CurriculumCard
                key={card.title}
                title={card.title}
                description={card.description}
                kind="feature"
                eyebrow="Platform"
                items={[...card.items]}
                imageSrc={card.imageSrc}
                imageAlt={card.imageAlt}
                href="/features"
                ctaLabel="See this feature"
              />
            ))}
          </div>
        </div>
      </section>

      <SocialProof />

      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-site items-center gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.08em] text-white/70">
              Why it exists
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Software with a clear classroom job.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-white/80">
              Morgan Bright is built for the moment a student stalls. Teachers
              get a diagnosis, another way to teach the same skill, and a record
              of what happened next.
            </p>
            <Link href="/about" className="btn-primary mt-8">
              About Morgan Bright
            </Link>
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

      <FaqSection
        faqs={productFaqs}
        heading="Questions educators ask about the platform"
        description="How Morgan Bright works in a classroom, a school, or across a district."
      />

      <section className="bg-paper-warm">
        <div className="mx-auto max-w-site px-5 py-16 sm:px-8 sm:py-20">
          <div className="max-w-2xl rounded bg-white p-8 shadow-card sm:p-10">
            <p className="section-label">Plans</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy text-balance sm:text-3xl">
              When you are ready to bring Morgan Bright to a classroom, school,
              or district.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-mute">
              Licensing, quotes, and demos live on the Plans pages. The rest of
              the site is here to show how the software works.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/plans" className="btn-primary">
                View plans
              </Link>
              <Link href="/demo" className="btn-outline">
                Request a demo
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
