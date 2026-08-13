import axios, { type AxiosInstance } from 'axios'

export abstract class BaseService {
  protected readonly http: AxiosInstance

  protected constructor() {
    this.http = axios.create({
      baseURL: import.meta.env.VITE_API_URL ?? '/api',
      headers: { 'Content-Type': 'application/json' },
      timeout: 15_000,
    })
  }
}
