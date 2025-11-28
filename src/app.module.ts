import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { FirestoreModule } from './modules/Firestore/firestore.module';
import { StorageModule } from './modules/storage/storage.module';
import { FirebaseAdminModule } from './modules/firebase-admin/firebase-admin.module';
import { CoursesModule } from './modules/courses/courses.module';

@Module({
  imports: [
    AuthModule,
    FirestoreModule,
    StorageModule,
    FirebaseAdminModule,
    CoursesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
