import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { FirestoreModule } from './modules/Firestore/firestore.module';
import { StorageModule } from './modules/storage/storage.module';
import { FirebaseAdminModule } from './modules/firebase-admin/firebase-admin.module';
import { CoursesModule } from './modules/courses/courses.module';
import { FirebaseAuthGuard } from './modules/auth/firestore-auth.guard';
import { RolesGuard } from './modules/auth/roles.guard';

@Module({
  imports: [
    AuthModule,
    FirestoreModule,
    StorageModule,
    FirebaseAdminModule,
    CoursesModule,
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
