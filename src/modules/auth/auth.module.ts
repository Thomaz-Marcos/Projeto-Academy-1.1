import { forwardRef, Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { AdminController } from './admin.controller';
import { RolesGuard } from './roles.guard';
import { FirebaseAdminModule } from '../firebase-admin/firebase-admin.module';
import { CoursesModule } from '../courses/courses.module';


@Module({
  imports: [FirebaseAdminModule, forwardRef(() => CoursesModule)],
  controllers: [AuthController, AdminController],
  providers: [AuthService, FirebaseAdminService, RolesGuard],
  exports: [AuthService, FirebaseAdminService, RolesGuard],
})
export class AuthModule {}
