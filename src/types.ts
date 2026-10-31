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
  source: string;
  imageCount: number;
  tableCount: number;
  sections: Section[];
};
