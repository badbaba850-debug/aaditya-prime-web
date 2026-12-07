export interface TopperEntry {
  rank: number;
  name: string;
  city: string;
  exam: "JEE" | "NEET";
  score: string;
  percentile: string;
}

export type LatestUploadFilter = "All" | "JEE" | "NEET";
