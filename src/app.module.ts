import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { StorageModule } from './modules/storage/storage.module';
import { FirebaseAdminModule } from './modules/firebase-admin/firebase-admin.module';
import { CoursesModule } from './modules/courses/courses.module';
import { FirebaseAuthGuard } from './modules/auth/firestore-auth.guard';
import { RolesGuard } from './modules/auth/roles.guard';
import { AdminModule } from './modules/Admin/admin.module';
import { jogoModule } from './modules/jogo/jogo.module';
import { EventEmitterModule } from '@nestjs/event-emitter';


@Module({
  imports: [
    AuthModule,
    StorageModule,
    FirebaseAdminModule,
    CoursesModule,
    AdminModule,
    jogoModule,
    EventEmitterModule.forRoot(),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: FirebaseAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
