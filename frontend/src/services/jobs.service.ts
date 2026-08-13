import { BaseService } from './base.service'
import type { CreateJobResponse, JobDetails, JobSummary } from '../types/jobs'

class JobsService extends BaseService {
  constructor() {
    super()
  }

  create(urls: string[], signal?: AbortSignal) {
    return this.http.post<CreateJobResponse>('/jobs', { urls }, { signal })
  }

  getAll(signal?: AbortSignal) {
    return this.http.get<JobSummary[]>('/jobs', { signal })
  }

  getById(id: string, signal?: AbortSignal) {
    return this.http.get<JobDetails>(`/jobs/${id}`, { signal })
  }

  cancel(id: string, signal?: AbortSignal) {
    return this.http.delete<JobDetails>(`/jobs/${id}`, { signal })
  }
}

export const jobsService = new JobsService()
