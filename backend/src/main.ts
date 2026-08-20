import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import LokiTransport from 'winston-loki';
import { AppModule } from './app.module';
import { MetricsMiddleware } from './metrics/metrics.middleware';

async function bootstrap() {
  const transports: winston.transport[] = [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
      ),
    }),
  ];
  if (process.env.LOKI_URL) {
    transports.push(
      new LokiTransport({
        host: process.env.LOKI_URL,
        labels: {
          application: 'backend',
          environment: process.env.NODE_ENV ?? 'development',
        },
        json: true,
        batching: true,
        interval: 5,
        onConnectionError: (error) =>
          console.error('Loki connection error', error),
      }),
    );
  }
  const app = await NestFactory.create(AppModule, {
    logger: WinstonModule.createLogger({ transports }),
  });
  const config = app.get(ConfigService);
  const metricsMiddleware = app.get(MetricsMiddleware);
  app.use(metricsMiddleware.use.bind(metricsMiddleware));
  app.setGlobalPrefix('api', { exclude: ['metrics'] });
  app.enableCors({
    origin: config.get<string>('CORS_ORIGIN', 'http://localhost:5173'),
  });
  app.enableShutdownHooks();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  await app.listen(config.get<number>('PORT', 3000));
}
void bootstrap();
