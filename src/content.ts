import type { Chapter, Section } from "./types";

// Add answer section IDs under their chapter ID when ready to release them.
export const releasedAnswerSections: Record<string, string[]> = {};
export const isSectionAvailable = (chapterId: string, section: Section) =>
  !["answers", "paper-answers"].includes(section.kind) ||
  (releasedAnswerSections[chapterId]?.includes(section.id) ?? false);

const modules = import.meta.glob("./content/*.json", {
  eager: true,
  import: "default",
});
export const chapters = Object.values(modules)
  .map((v) => v as Chapter)
  .sort((a, b) => a.number - b.number);
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
