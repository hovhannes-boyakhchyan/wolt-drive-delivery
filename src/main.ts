import { AllExceptionsFilter, ResponseFormatInterceptor } from '@bringit/nestjs-http';
import { bootstrapObservability } from '@bringit/observability';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });
  bootstrapObservability(app);
  const configs: ConfigService = app.get(ConfigService);

  app.setGlobalPrefix('wolt-delivery');

  app.useGlobalInterceptors(new ResponseFormatInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());

  app.enableShutdownHooks();

  const logger = new Logger('WOLT DELIVERY SERVICE');
  const port = configs.getOrThrow<number>('PORT');
  const NODE_ENV = configs.get<string>('NODE_ENV');

  await app.listen(port, () => {
    logger.log(`Service is running on ==>> http://...:${port}`);
    logger.log(`ENVIRONMENT ==>> ${NODE_ENV}`);
  });
}
void bootstrap();
