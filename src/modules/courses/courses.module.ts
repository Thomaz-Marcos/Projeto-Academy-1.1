import { forwardRef, Module } from '@nestjs/common';
import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';
import { FirebaseAdminModule } from '../firebase-admin/firebase-admin.module';
import { AuthModule } from '../auth/auth.module';
import { NotificaçãoModule } from '../notificação/notificação.module';


@Module({
  imports: [FirebaseAdminModule,forwardRef(() => AuthModule),NotificaçãoModule],
  controllers: [CoursesController],
  providers: [CoursesService],
  exports:[CoursesService]
})
export class CoursesModule {}
