import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const logger = new Logger('Bootstrap');

  //metodo para que o Front chame o Backend
  app.enableCors({
    origin: '*', // Depois colocar a url do front
    methods: 'GET,POST,PUT,DELETE,PATCH',
    allowedHeaders: 'Content-Type,Authorization',
  });

  // validação automatica dos DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // vai remover campos extras
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  // prefio global => http://sua-api.com/api/rota
  app.setGlobalPrefix('api');

  const port = process.env.PORT ?? 3000;

  await app.listen(port);

  logger.log(`Api rodando em http://localhost:${port}/api`);
}
bootstrap().catch((err) => {
  console.error('Erro ao iniciar aplicação:', err);
  process.exit(1);
});
