import { MetricsController } from './metrics.controller';
import { MetricsService } from './metrics.service';

describe('MetricsController', () => {
  it('renders metrics from the service', async () => {
    const service = { render: jest.fn().mockResolvedValue('# metrics') };
    const controller = new MetricsController(
      service as unknown as MetricsService,
    );

    await expect(controller.getMetrics()).resolves.toBe('# metrics');
    expect(service.render).toHaveBeenCalledTimes(1);
  });
});
