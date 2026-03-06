import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import envs from './config/envs';

async function bootstrap() {
  const port = envs().PORT;
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.NATS,
    options: {
      servers: envs().NATS_SERVERS
    },
  });

  const logger = new Logger('Bootstrap');

  app.useGlobalPipes(new ValidationPipe(
    {
      forbidNonWhitelisted: true,
      whitelist: true,
    }
  ));

  await app.listen();

  logger.debug(`Orders microservice is running on PORT: ${port} 🚀🚀🚀`);
}
bootstrap();
