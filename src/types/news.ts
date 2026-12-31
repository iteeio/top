export type RankingPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface RepoNewsItem {
  rank: number;
  id: number;
  fullName: string;
  name: string;
  owner: {
    login: string;
    avatarUrl: string;
  };
  htmlUrl: string;
  homepage: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  openIssues: number;
  topics: string[];
  createdAt: string;
  updatedAt: string;
  license: string | null;
  headline: string;
  summary: string;
  category: string;
  aiGenerated: boolean;
}

export interface DailyDigest {
  date: string;
  generatedAt: string;
  aiEnabled: boolean;
  source: string;
  periods: Record<RankingPeriod, RepoNewsItem[]>;
}

export interface ArchiveIndex {
  updatedAt: string;
  dates: string[];
}
