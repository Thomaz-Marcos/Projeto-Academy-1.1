import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  // 1. Configuração do CORS
  app.enableCors({
    origin: '*', 
    methods: 'GET,POST,PUT,DELETE,PATCH',
    allowedHeaders: 'Content-Type,Authorization',
  });

  // 2. Validação Global (DTOs)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // 3. Prefixo Global (/api)
  app.setGlobalPrefix('api');

  // 4. Configuração do Swagger (Documentação)
  const config = new DocumentBuilder()
    .setTitle('LIDS - Evereste Academy')
    .setDescription('API de gestão de cursos, aulas e gamificação')
    .setVersion('1.0')
    .addBearerAuth() // Permite colocar o Token JWT no cadeado do Swagger
    .build();
    
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document); 

  // 5. Iniciar Servidor
  const port = process.env.PORT || 3000;
  await app.listen(port);

  logger.log(`🚀 API rodando em: http://localhost:${port}/api`);
  logger.log(`📄 Documentação em: http://localhost:${port}/api/docs`);
}

bootstrap().catch((err) => {
  console.error('❌ Erro fatal ao iniciar aplicação:', err);
  process.exit(1);
});
