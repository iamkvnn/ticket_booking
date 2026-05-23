import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConsoleLogger, ValidationPipe, VersioningType } from '@nestjs/common';
import { validationPipeOptions } from './common/pipe';
import { HttpExceptionFilter } from './common/filter';
import {
  HttpLoggingInterceptor,
  ResponseTransformInterceptor,
} from './common/interceptor';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

declare const module: any;

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: new ConsoleLogger({
      json: false,
      prefix: 'Booking API',
    }),
    rawBody: true, // Enable raw body for webhook signature verification
  });
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });
  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.useGlobalPipes(new ValidationPipe(validationPipeOptions));
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(
    new HttpLoggingInterceptor(),
    new ResponseTransformInterceptor(),
  );

  const config = new DocumentBuilder()
    .setTitle('Booking API')
    .setDescription('The Booking API description')
    .addBearerAuth()
    .setVersion('1.0')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/v1/api-docs', app, documentFactory, {
    jsonDocumentUrl: 'api/v1/api-docs-json',
  });

  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 8080);

  if (module.hot) {
    module.hot.accept();
    module.hot.dispose(() => app.close());
  }
}
bootstrap();
