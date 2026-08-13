import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import {
  MAX_CONCURRENT_CHECKS,
  MAX_RESULT_DELAY_MS,
  MAX_URLS_PER_JOB,
} from './jobs.constants';
import {
  Job,
  JobStatistics,
  JobStatus,
  JobSummary,
  UrlCheck,
  UrlCheckStatus,
} from './jobs.types';

@Injectable()
export class JobsService {
  private readonly jobs = new Map<string, Job>();
  private readonly requestTimeoutMs: number;

  constructor(private readonly config: ConfigService) {
    this.requestTimeoutMs = this.positiveInteger('REQUEST_TIMEOUT_MS', 10_000);
  }

  create(urls: string[]): { jobId: string } {
    if (urls.length > MAX_URLS_PER_JOB) {
      throw new BadRequestException(
        `Задание может содержать не более ${MAX_URLS_PER_JOB} URL`,
      );
    }

    const job: Job = {
      id: randomUUID(),
      createdAt: new Date(),
      startedAt: null,
      finishedAt: null,
      status: JobStatus.Pending,
      urls: urls.map((url) => ({
        url,
        status: UrlCheckStatus.Pending,
        httpStatus: null,
        error: null,
        startedAt: null,
        finishedAt: null,
        durationMs: null,
      })),
    };

    this.jobs.set(job.id, job);
    setImmediate(() => void this.process(job));

    return { jobId: job.id };
  }

  findAll(): JobSummary[] {
    return [...this.jobs.values()]
      .sort(
        (left, right) => right.createdAt.getTime() - left.createdAt.getTime(),
      )
      .map((job) => ({
        id: job.id,
        createdAt: job.createdAt,
        status: job.status,
        totalUrls: job.urls.length,
        statistics: this.getStatistics(job),
      }));
  }

  findOne(id: string): Job {
    return this.getJob(id);
  }

  cancel(id: string): Job {
    const job = this.getJob(id);

    if (this.isTerminal(job.status)) {
      return job;
    }

    job.status = JobStatus.Cancelled;
    job.finishedAt = new Date();
    for (const check of job.urls) {
      if (check.status === UrlCheckStatus.Pending) {
        check.status = UrlCheckStatus.Cancelled;
        check.finishedAt = job.finishedAt;
      }
    }

    return job;
  }

  private async process(job: Job): Promise<void> {
    if (job.status === JobStatus.Cancelled) return;

    job.status = JobStatus.InProgress;
    job.startedAt = new Date();
    let cursor = 0;

    const worker = async (): Promise<void> => {
      while (job.status !== JobStatus.Cancelled) {
        const index = cursor++;
        const check = job.urls[index];
        if (!check) return;
        await this.checkUrl(check);
      }
    };

    try {
      await Promise.all(
        Array.from(
          { length: Math.min(MAX_CONCURRENT_CHECKS, job.urls.length) },
          () => worker(),
        ),
      );

      if (!this.isCancelled(job)) {
        job.status = JobStatus.Completed;
        job.finishedAt = new Date();
      }
    } catch {
      if (!this.isCancelled(job)) {
        job.status = JobStatus.Failed;
        job.finishedAt = new Date();
      }
    }
  }

  private async checkUrl(check: UrlCheck): Promise<void> {
    check.status = UrlCheckStatus.InProgress;
    check.startedAt = new Date();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.requestTimeoutMs);

    let httpStatus: number | null = null;
    let status: UrlCheckStatus = UrlCheckStatus.Error;
    let errorMessage: string | null = null;

    try {
      const response = await fetch(check.url, {
        method: 'HEAD',
        redirect: 'follow',
        signal: controller.signal,
      });
      httpStatus = response.status;
      if (response.ok) {
        status = UrlCheckStatus.Success;
      } else {
        errorMessage = `HTTP-запрос завершился со статусом ${response.status}`;
      }
    } catch (error) {
      errorMessage =
        error instanceof Error ? error.message : 'Неизвестная ошибка проверки URL';
    } finally {
      clearTimeout(timeout);
      await this.delay(this.resultDelay());
      check.httpStatus = httpStatus;
      check.status = status;
      check.error = errorMessage;
      check.finishedAt = new Date();
      check.durationMs = check.finishedAt.getTime() - check.startedAt.getTime();
    }
  }

  private getJob(id: string): Job {
    const job = this.jobs.get(id);
    if (!job) throw new NotFoundException(`Задание ${id} не найдено`);
    return job;
  }

  private getStatistics(job: Job): JobStatistics {
    return job.urls.reduce<JobStatistics>(
      (statistics, check) => {
        if (check.status === UrlCheckStatus.Success) statistics.success++;
        if (check.status === UrlCheckStatus.Error) statistics.error++;
        if (
          check.status === UrlCheckStatus.Pending ||
          check.status === UrlCheckStatus.InProgress
        ) {
          statistics.pending++;
        }
        return statistics;
      },
      { success: 0, error: 0, pending: 0 },
    );
  }

  private isTerminal(status: JobStatus): boolean {
    return [
      JobStatus.Completed,
      JobStatus.Cancelled,
      JobStatus.Failed,
    ].includes(status);
  }

  private isCancelled(job: Job): boolean {
    return job.status === JobStatus.Cancelled;
  }

  private delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }

  private resultDelay(): number {
    return Math.floor(Math.random() * (MAX_RESULT_DELAY_MS + 1));
  }

  private positiveInteger(name: string, fallback: number): number {
    const value = Number(this.config.get<string | number>(name, fallback));
    return Number.isInteger(value) && value > 0 ? value : fallback;
  }
}
