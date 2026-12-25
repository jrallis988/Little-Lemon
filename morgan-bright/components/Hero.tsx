import Link from "next/link";
import { ProductPreview } from "@/components/ProductPreview";

export function Hero() {
  return (
    <section className="bg-navy pt-[4.25rem] text-white">
      <div className="mx-auto grid max-w-site items-center gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div className="max-w-xl">
          <p className="animate-fade-up text-sm font-bold uppercase tracking-[0.14em] text-white/80">
            Academic software for classrooms
          </p>
          <h1
            className="mt-4 animate-fade-up text-4xl font-bold leading-[1.1] tracking-tight text-balance sm:text-5xl md:text-6xl"
            style={{ animationDelay: "0.08s" }}
          >
            See the learner. Change the path. Track the progress.
          </h1>
          <p
            className="mt-5 animate-fade-up text-lg leading-relaxed text-white/90 sm:text-xl"
            style={{ animationDelay: "0.16s" }}
          >
            Morgan Bright helps teachers diagnose learning hurdles, adapt
            instruction to different learning styles, and monitor what is
            working—in one classroom-ready platform.
          </p>
          <div
            className="mt-8 flex animate-fade-up flex-wrap gap-3"
            style={{ animationDelay: "0.24s" }}
          >
            <Link href="/features" className="btn-primary">
              Explore the platform
            </Link>
            <Link href="/#how-it-works" className="btn-secondary">
              See how it works
            </Link>
          </div>
        </div>

        <div className="animate-fade-up" style={{ animationDelay: "0.2s" }}>
          <ProductPreview />
        </div>
      </div>
    </section>
  );
}
