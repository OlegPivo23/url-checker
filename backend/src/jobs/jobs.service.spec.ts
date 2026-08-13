import { NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JobStatus, UrlCheckStatus } from './jobs.types';
import { JobsService } from './jobs.service';

describe('JobsService', () => {
  let service: JobsService;

  beforeEach(() => {
    jest.useFakeTimers();
    service = new JobsService(
      new ConfigService({
        REQUEST_TIMEOUT_MS: 10_000,
      }),
    );
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('creates a pending job and exposes its summary', () => {
    const { jobId } = service.create([
      'https://example.com',
      'https://example.org',
    ]);

    expect(service.findOne(jobId)).toMatchObject({
      id: jobId,
      status: JobStatus.Pending,
      urls: [
        { url: 'https://example.com', status: UrlCheckStatus.Pending },
        { url: 'https://example.org', status: UrlCheckStatus.Pending },
      ],
    });
    expect(service.findAll()).toEqual([
      expect.objectContaining({
        id: jobId,
        totalUrls: 2,
        statistics: { success: 0, error: 0, pending: 2 },
      }),
    ]);
  });

  it('cancels a job and all checks that have not started', () => {
    const { jobId } = service.create(['https://example.com']);

    const job = service.cancel(jobId);

    expect(job.status).toBe(JobStatus.Cancelled);
    expect(job.finishedAt).toBeInstanceOf(Date);
    expect(job.urls[0].status).toBe(UrlCheckStatus.Cancelled);
  });

  it('throws for an unknown job', () => {
    expect(() => service.findOne('missing')).toThrow(NotFoundException);
  });

  it('rejects jobs that exceed the configured URL limit', () => {
    expect(() =>
      service.create(Array.from({ length: 101 }, () => 'https://example.com')),
    ).toThrow('Задание может содержать не более 100 URL');
  });

  it('runs no more than five HEAD requests concurrently', async () => {
    jest.useRealTimers();
    const randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0);
    let activeRequests = 0;
    let peakRequests = 0;
    const releases: Array<() => void> = [];
    const fetchSpy = jest.spyOn(global, 'fetch').mockImplementation(() => {
      activeRequests++;
      peakRequests = Math.max(peakRequests, activeRequests);

      return new Promise<Response>((resolve) => {
        releases.push(() => {
          activeRequests--;
          resolve(new Response(null, { status: 200 }));
        });
      });
    });

    const { jobId } = service.create(
      Array.from({ length: 12 }, (_, index) => `https://example.com/${index}`),
    );

    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(fetchSpy).toHaveBeenCalledTimes(5);
    expect(peakRequests).toBe(5);

    while (service.findOne(jobId).status !== JobStatus.Completed) {
      const release = releases.shift();
      if (release) release();
      await new Promise<void>((resolve) => setImmediate(resolve));
    }

    expect(fetchSpy).toHaveBeenCalledTimes(12);
    expect(peakRequests).toBe(5);
    fetchSpy.mockRestore();
    randomSpy.mockRestore();
  });

  it('does not expose an HTTP result before the artificial delay ends', async () => {
    const fetchSpy = jest
      .spyOn(global, 'fetch')
      .mockResolvedValue(new Response(null, { status: 204 }));
    service = new JobsService(
      new ConfigService({
        REQUEST_TIMEOUT_MS: 10_000,
      }),
    );
    const randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0.999_999);

    const { jobId } = service.create(['https://example.com']);
    await jest.advanceTimersByTimeAsync(0);

    expect(service.findOne(jobId).urls[0]).toMatchObject({
      status: UrlCheckStatus.InProgress,
      httpStatus: null,
      error: null,
    });

    await jest.advanceTimersByTimeAsync(10_000);

    expect(service.findOne(jobId).urls[0]).toMatchObject({
      status: UrlCheckStatus.Success,
      httpStatus: 204,
      error: null,
    });
    fetchSpy.mockRestore();
    randomSpy.mockRestore();
  });
});
