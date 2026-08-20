import { MetricsService } from './metrics.service';

describe('MetricsService', () => {
  let service: MetricsService;

  beforeEach(() => {
    service = new MetricsService();
  });

  it('exposes default process metrics', async () => {
    const metrics = await service.render();

    expect(metrics).toContain('backend_process_cpu_seconds_total');
  });

  it('records HTTP counters and duration using bounded route labels', async () => {
    service.observeHttpRequest(
      { method: 'GET', route: '/api/jobs/:id', status_code: '404' },
      0.125,
    );

    const metrics = await service.render();
    expect(metrics).toContain(
      'backend_http_requests_total{method="GET",route="/api/jobs/:id",status_code="404"} 1',
    );
    expect(metrics).toContain(
      'backend_http_request_duration_seconds_sum{method="GET",route="/api/jobs/:id",status_code="404"} 0.125',
    );
  });
});
