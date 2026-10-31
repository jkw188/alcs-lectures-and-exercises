export type Section = {
  id: string;
  title: string;
  kind: string;
  html: string;
  text: string;
  words: number;
};
export type Chapter = {
  id: string;
  number: number;
  title: string;
  description: string;
  source: string; // Local source metadata, never a public download URL.
  imageCount: number;
  tableCount: number;
  sections: Section[];
};
