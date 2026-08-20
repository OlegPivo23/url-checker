import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { MetricsService } from './metrics.service';

@Injectable()
export class MetricsMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HttpRequest');

  constructor(private readonly metrics: MetricsService) {}

  use(request: Request, response: Response, next: NextFunction): void {
    if (request.path === '/metrics') {
      next();
      return;
    }

    const startedAt = process.hrtime.bigint();
    response.once('finish', () => {
      const durationSeconds = Number(process.hrtime.bigint() - startedAt) / 1e9;
      const routePath = this.routePath(request.route);
      const labels = {
        method: request.method,
        route: routePath ? `${request.baseUrl}${routePath}` : 'unmatched',
        status_code: String(response.statusCode),
      };
      this.metrics.observeHttpRequest(labels, durationSeconds);
      this.logger.log({
        message: 'HTTP request completed',
        ...labels,
        duration_ms: durationSeconds * 1_000,
      });
    });
    next();
  }

  private routePath(route: unknown): string | null {
    if (typeof route !== 'object' || route === null || !('path' in route)) {
      return null;
    }
    return typeof route.path === 'string' ? route.path : null;
  }
}
