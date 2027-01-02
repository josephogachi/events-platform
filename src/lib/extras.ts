import type { Category } from "@/lib/templates";

export const peopleHeading: Record<Category, string> = {
  wedding: "Bridal party", funeral: "Family and pall bearers", birthday: "Hosts", meeting: "Speakers",
};

// Sections a host can switch off
export const sectionNames = {
  story: "Story or obituary", people: "People", programme: "Programme", dressCode: "Dress code",
  gifts: "Gift ideas", gallery: "Photo gallery", video: "Video", contributions: "Contributions",
};

export type Extras = { people?: string; dressCode?: string; gifts?: string };
export type ThemeExtras = { extras?: Extras; hidden?: string[] };