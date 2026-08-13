export type JobStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'failed'

export type UrlCheckStatus =
  | 'pending'
  | 'in_progress'
  | 'success'
  | 'error'
  | 'cancelled'

export interface JobStatistics {
  success: number
  error: number
  pending: number
}

export interface JobSummary {
  id: string
  createdAt: string
  status: JobStatus
  totalUrls: number
  statistics: JobStatistics
}

export interface UrlCheck {
  url: string
  status: UrlCheckStatus
  httpStatus: number | null
  error: string | null
  startedAt: string | null
  finishedAt: string | null
  durationMs: number | null
}

export interface JobDetails {
  id: string
  createdAt: string
  startedAt: string | null
  finishedAt: string | null
  status: JobStatus
  urls: UrlCheck[]
}

export interface CreateJobResponse {
  jobId: string
}
