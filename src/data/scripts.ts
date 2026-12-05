export type ScriptFormat = "Feature" | "Pilot" | "Limited Series" | "Series";
export type ScriptMedium = "Film" | "Television";
export type ScriptStatus = "Spec" | "In Development" | "Produced" | "Pages Available";

export type Script = {
  id: string;
  title: string;
  format: ScriptFormat;
  medium: ScriptMedium;
  genre: string;
  status: ScriptStatus;
  pages: number;
  logline: string;
  tone: string;
};

export const company = {
  name: "The East Coast Motion Picture Company",
  shortName: "ECMCo.",
  logo: "/logo.png",
  mark: "/ec-mark.png",
};

export const writer = {
  name: "James Rallis",
  role: "Screenwriter — Film & Television",
  location: "East Coast, USA",
  email: "jjrallis@unh.edu",
  tagline: "East Coast stories for the screen—features, pilots, and series.",
  bio: [
    "James Rallis writes live-action film and television rooted in Atlantic towns, working lives, and the quiet pressure of weather and place. His scripts favor moral weather over spectacle—characters who earn every turn on the page before the story ever reaches a set.",
    "The slate spans features, pilots, and limited series: ferry captains and mill heirs, EMS dispatchers and shipyard families, independent cinema owners and musicians rebuilding a scene. Geography is never backdrop. It is the force that shapes what people can keep and what they have to lose.",
    "Based on the East Coast, he develops original material for the screen with an eye toward precise dialogue, inherited debts, and the kind of suspense that arrives like fog—slow, local, and hard to leave.",
  ],
  themes: [
    "Place as pressure",
    "Working-class Atlantic",
    "Family & inheritance",
    "Quiet suspense",
  ],
  focus: [
    { label: "Formats", value: "Features · Pilots · Limited Series" },
    { label: "Territory", value: "New England & Atlantic Coast" },
    { label: "Mode", value: "Original drama & thriller" },
  ],
  /** Optional industry URLs. Leave blank until the real profile is ready. */
  links: {
    imdb: "",
    linkedin: "",
  },
};

export const scripts: Script[] = [
  {
    id: "harbor-light",
    title: "Harbor Light",
    format: "Feature",
    medium: "Film",
    genre: "Drama",
    status: "Pages Available",
    pages: 108,
    logline:
      "A Cape Cod ferry captain confronts a past that resurfaces with the winter fog—and a passenger who knows what he buried.",
    tone: "#7a8fa8",
  },
  {
    id: "north-of-providence",
    title: "North of Providence",
    format: "Limited Series",
    medium: "Television",
    genre: "Crime",
    status: "In Development",
    pages: 62,
    logline:
      "When federal investigators close in on a family-owned mill town, a reluctant heir must choose between blood and the truth.",
    tone: "#b85c3a",
  },
  {
    id: "wire-and-wood",
    title: "Wire & Wood",
    format: "Pilot",
    medium: "Television",
    genre: "Drama",
    status: "Spec",
    pages: 58,
    logline:
      "After a landmark club closes, musicians and promoters rebuild a regional scene—and reopen old debts in the process.",
    tone: "#c4a06a",
  },
  {
    id: "the-last-matinee",
    title: "The Last Matinee",
    format: "Feature",
    medium: "Film",
    genre: "Thriller",
    status: "Spec",
    pages: 104,
    logline:
      "An independent cinema owner discovers the final reel of a film that was never meant to screen—and someone willing to kill for it.",
    tone: "#a87840",
  },
  {
    id: "salt-line",
    title: "Salt Line",
    format: "Series",
    medium: "Television",
    genre: "Drama",
    status: "In Development",
    pages: 55,
    logline:
      "A coastal EMS dispatcher in New Hampshire tracks overnight emergencies—and a pattern that points back to her own missing sister.",
    tone: "#5a7a8a",
  },
  {
    id: "atlantic-room",
    title: "Atlantic Room",
    format: "Feature",
    medium: "Film",
    genre: "Romance",
    status: "Pages Available",
    pages: 98,
    logline:
      "Two strangers share a Portland boarding house during a week of nor'easters and decide whether the storm is an ending or a beginning.",
    tone: "#8a9bb5",
  },
  {
    id: "salt-and-iron",
    title: "Salt & Iron",
    format: "Feature",
    medium: "Film",
    genre: "Drama",
    status: "In Development",
    pages: 112,
    logline:
      "A Maine shipyard faces its final season as a father and daughter fight to finish one last hull before the work disappears.",
    tone: "#6d8a7a",
  },
];
