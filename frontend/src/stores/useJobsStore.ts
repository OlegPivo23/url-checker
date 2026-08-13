import axios from 'axios'
import { defineStore, storeToRefs } from 'pinia'
import { jobsService } from '../services/jobs.service'
import type { JobDetails, JobStatus, JobSummary } from '../types/jobs'

const POLL_INTERVAL_MS = 1_500
const TERMINAL_STATUSES: JobStatus[] = ['completed', 'cancelled', 'failed']

let pollTimer: ReturnType<typeof setTimeout> | null = null
let detailsController: AbortController | null = null
let selectionVersion = 0

interface JobsState {
  jobs: JobSummary[]
  activeJobId: string | null
  activeJob: JobDetails | null
  isJobsLoading: boolean
  isDetailsLoading: boolean
  isCreating: boolean
  cancellingJobIds: string[]
  error: string | null
}

export const useJobsStore = defineStore('jobs', {
  state: (): JobsState => ({
    jobs: [],
    activeJobId: null,
    activeJob: null,
    isJobsLoading: false,
    isDetailsLoading: false,
    isCreating: false,
    cancellingJobIds: [],
    error: null,
  }),

  actions: {
    async loadJobs(): Promise<void> {
      this.isJobsLoading = true
      try {
        const { data } = await jobsService.getAll()
        this.jobs = data
      } catch (reason) {
        this.setError(reason)
      } finally {
        this.isJobsLoading = false
      }
    },

    async createJob(urls: string[]): Promise<boolean> {
      this.isCreating = true
      this.error = null
      try {
        const { data } = await jobsService.create(urls)
        await this.selectJob(data.jobId)
        await this.loadJobs()
        return true
      } catch (reason) {
        this.setError(reason)
        return false
      } finally {
        this.isCreating = false
      }
    },

    async selectJob(jobId: string): Promise<void> {
      this.stopPolling()
      this.activeJobId = jobId
      this.activeJob = null
      this.isDetailsLoading = true
      const version = selectionVersion
      await this.fetchActiveJob(jobId, version)
    },

    async cancelJob(jobId: string): Promise<void> {
      if (this.cancellingJobIds.includes(jobId)) return

      this.cancellingJobIds = [...this.cancellingJobIds, jobId]
      this.error = null
      try {
        const { data } = await jobsService.cancel(jobId)
        if (this.activeJobId === jobId) {
          this.activeJob = data
          this.stopPollingRequestOnly()
        }
        await this.loadJobs()
      } catch (reason) {
        this.setError(reason)
      } finally {
        this.cancellingJobIds = this.cancellingJobIds.filter((id) => id !== jobId)
      }
    },

    stopPolling(): void {
      selectionVersion++
      this.stopPollingRequestOnly()
    },

    async fetchActiveJob(jobId: string, version: number): Promise<void> {
      detailsController = new AbortController()
      try {
        const { data } = await jobsService.getById(jobId, detailsController.signal)
        if (version !== selectionVersion || this.activeJobId !== jobId) return

        this.activeJob = data
        this.isDetailsLoading = false
        if (TERMINAL_STATUSES.includes(data.status)) {
          await this.loadJobs()
          return
        }

        pollTimer = setTimeout(
          () => void this.fetchActiveJob(jobId, version),
          POLL_INTERVAL_MS,
        )
      } catch (reason) {
        if (axios.isCancel(reason) || version !== selectionVersion) return
        this.isDetailsLoading = false
        this.setError(reason)
      }
    },

    stopPollingRequestOnly(): void {
      if (pollTimer) clearTimeout(pollTimer)
      pollTimer = null
      detailsController?.abort()
      detailsController = null
      this.isDetailsLoading = false
    },

    setError(reason: unknown): void {
      if (axios.isAxiosError<{ message?: string | string[] }>(reason)) {
        const message = reason.response?.data?.message
        this.error = Array.isArray(message)
          ? message.join('\n')
          : (message ?? reason.message)
        return
      }

      this.error = reason instanceof Error ? reason.message : 'Произошла ошибка'
    },
  },
})

export const useJobsStoreRef = () => storeToRefs(useJobsStore())
