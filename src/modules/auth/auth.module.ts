import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { FirebaseAuthGuard } from './firestore-auth.guard';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService, FirebaseAuthGuard, FirebaseAdminService],
  exports: [AuthService, FirebaseAuthGuard, FirebaseAdminService],
})
export class AuthModule {}
