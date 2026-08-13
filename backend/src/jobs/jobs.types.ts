export enum JobStatus {
  Pending = 'pending',
  InProgress = 'in_progress',
  Completed = 'completed',
  Cancelled = 'cancelled',
  Failed = 'failed',
}

export enum UrlCheckStatus {
  Pending = 'pending',
  InProgress = 'in_progress',
  Success = 'success',
  Error = 'error',
  Cancelled = 'cancelled',
}

export interface UrlCheck {
  url: string;
  status: UrlCheckStatus;
  httpStatus: number | null;
  error: string | null;
  startedAt: Date | null;
  finishedAt: Date | null;
  durationMs: number | null;
}

export interface Job {
  id: string;
  createdAt: Date;
  startedAt: Date | null;
  finishedAt: Date | null;
  status: JobStatus;
  urls: UrlCheck[];
}

export interface JobStatistics {
  success: number;
  error: number;
  pending: number;
}

export interface JobSummary {
  id: string;
  createdAt: Date;
  status: JobStatus;
  totalUrls: number;
  statistics: JobStatistics;
}
