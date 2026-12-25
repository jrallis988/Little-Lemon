export const site = {
  name: "Morgan Bright",
  tagline: "Academic software for classrooms, schools, and districts",
  description:
    "Morgan Bright academic software helps teachers diagnose learning hurdles, adapt instruction, and track progress.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://morganbright.learn",
  email: process.env.NEXT_PUBLIC_SALES_EMAIL ?? "sales@morganbright.learn",
  phone: process.env.NEXT_PUBLIC_SALES_PHONE ?? "(603) 555-0148",
  address:
    process.env.NEXT_PUBLIC_BUSINESS_ADDRESS ??
    "Portsmouth, NH · Serving schools nationwide",
  /** Fictional brand for a UI/UX portfolio case study — not a live product. */
  portfolio: true,
  portfolioNote:
    "Portfolio concept. Morgan Bright is a fictional education-software brand built to demonstrate product-site design, not a live company.",
};

export const navLinks = [
  { href: "/features", label: "Features" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/plans", label: "Plans" },
  { href: "/contact", label: "Contact" },
] as const;

export const capabilities = [
  "Learning diagnostics",
  "Four learning pathways",
  "Adaptive lesson modules",
  "Class dashboards",
  "Family-ready reports",
  "School and district views",
] as const;

export const plans = [
  {
    id: "classroom",
    name: "Classroom",
    price: "$49",
    priceSuffix: "/ teacher / month",
    billingNote: "Billed annually at $490 (2 months free)",
    summary:
      "For individual teachers who need diagnostics, adaptive lessons, and class-level reporting.",
    highlights: [
      "1 teacher seat",
      "Up to 35 student profiles",
      "Class-level dashboards",
      "Email support",
    ],
    bestFor: "Individual teachers and tutors",
    featured: false,
  },
  {
    id: "school",
    name: "School",
    price: "From $2,400",
    priceSuffix: "/ school / year",
    billingNote: "Typical campus range: $2,400–$6,000 based on seats",
    summary:
      "For campuses and intervention teams that need shared workflows and campus reporting.",
    highlights: [
      "Multiple teacher seats",
      "Shared student records",
      "Campus reporting",
      "Implementation guide",
    ],
    bestFor: "Schools and intervention teams",
    featured: true,
  },
  {
    id: "district",
    name: "District",
    price: "Custom",
    priceSuffix: "district pricing",
    billingNote: "Volume licensing + onboarding included",
    summary:
      "For multi-school rollouts with centralized administration and leadership reporting.",
    highlights: [
      "Multi-school provisioning",
      "Role-based access",
      "District insights",
      "Onboarding support",
    ],
    bestFor: "Districts and multi-campus systems",
    featured: false,
  },
] as const;

export const features = [
  {
    title: "Learning profile diagnostics",
    description:
      "Identify skill gaps and learning-style mismatches so teachers know exactly where each student is getting stuck.",
    items: [
      "Placement screener",
      "Learning-style inventory",
      "Baseline comprehension check",
    ],
    imageSrc: "/images/card-diagnostic.jpg",
    imageAlt: "Educator reviewing diagnostic insights in academic software",
  },
  {
    title: "Adaptive instruction modules",
    description:
      "Assign digital lessons that reteach the same concept through multiple modalities without rebuilding units by hand.",
    items: [
      "Multi-pathway lesson tracks",
      "Practice with feedback",
      "Reteach and extension options",
    ],
    imageSrc: "/images/card-modules.jpg",
    imageAlt: "Students engaging with digital learning modules",
  },
  {
    title: "Progress monitoring dashboards",
    description:
      "Track mastery, regroup students, and share clear summaries with families and support teams.",
    items: [
      "Weekly mastery checks",
      "Intervention regrouping cues",
      "Exportable reports",
    ],
    imageSrc: "/images/card-path.jpg",
    imageAlt: "Teacher reviewing student progress dashboard",
  },
] as const;

export const trustStats = [
  { label: "Teacher setup time", value: "< 30 min" },
  { label: "Learning pathways", value: "4 styles" },
  { label: "Support response", value: "1 business day" },
] as const;

export const testimonials = [
  {
    name: "Maya Ortiz",
    role: "Grade 4 Teacher",
    org: "Harborview Elementary",
    quote:
      "I finally have a clear next step when a student stalls. The diagnostic tells me why, and the modules give me another way in.",
  },
  {
    name: "James Keller",
    role: "Intervention Coordinator",
    org: "North River School District",
    quote:
      "We needed one shared process across pull-out groups. Morgan Bright made regrouping and progress checks consistent campus-wide.",
  },
  {
    name: "Priya Shah",
    role: "Curriculum Director",
    org: "Lakeside Charter Network",
    quote:
      "We could see classroom use and student movement in one place, then decide whether a wider rollout made sense.",
  },
] as const;

export const planComparison = [
  {
    feature: "Teacher seats",
    classroom: "1",
    school: "Campus pack",
    district: "Multi-school",
  },
  {
    feature: "Student profiles",
    classroom: "Up to 35",
    school: "Scaled by seats",
    district: "District-wide",
  },
  {
    feature: "Shared student records",
    classroom: "—",
    school: "Included",
    district: "Included",
  },
  {
    feature: "Campus / district reporting",
    classroom: "Class only",
    school: "Campus",
    district: "Cross-school",
  },
  {
    feature: "Implementation support",
    classroom: "Email",
    school: "Guide + email",
    district: "Onboarding included",
  },
  {
    feature: "Purchase path",
    classroom: "Self-serve quote",
    school: "Quoted annually",
    district: "PO / volume license",
  },
] as const;

export const productFaqs = [
  {
    question: "What is Morgan Bright?",
    answer:
      "Morgan Bright is academic software that helps teachers diagnose learning hurdles, assign adaptive lessons, and monitor student progress in one workspace.",
  },
  {
    question: "Who is it for?",
    answer:
      "Classroom teachers use it with their own students. Schools use shared records and campus reporting. Districts use it to keep intervention consistent across schools.",
  },
  {
    question: "Does it replace the teacher?",
    answer:
      "No. The platform surfaces evidence and next-step options. Teachers still choose the pathway, grouping, and whether a student needs reteaching or extension.",
  },
  {
    question: "What are the four learning pathways?",
    answer:
      "Lessons can be assigned through visual, auditory, kinesthetic, and verbal routes so a student can meet the same skill from another direction.",
  },
  {
    question: "How long does setup take?",
    answer:
      "A Classroom teacher can usually create a class, run a first diagnostic, and assign a module in under 30 minutes. School and district rollouts add account setup and training.",
  },
] as const;

export const salesFaqs = [
  {
    question: "Can we pilot before a full campus purchase?",
    answer:
      "Yes. Many schools start with Classroom seats or a first-semester School pilot. Sales can recommend a scope that matches your evaluation window.",
  },
  {
    question: "How does School pricing work beyond the $2,400 starting point?",
    answer:
      "School plans are quoted by teacher seats and rollout scope. Typical campuses land between $2,400 and $6,000 per year. Share your seat count for a firm quote.",
  },
  {
    question: "How do purchasing and billing work?",
    answer:
      "Classroom can be billed annually. School and District are quoted annually and can run through purchase order, invoice, or your preferred procurement process.",
  },
  {
    question: "What happens after I request a demo or pricing?",
    answer:
      "Sales follows up within one business day to confirm goals, timeline, and the right license tier—then schedules a walkthrough, sends pricing guidance, or both.",
  },
] as const;

/** @deprecated Use productFaqs or salesFaqs */
export const faqs = productFaqs;
