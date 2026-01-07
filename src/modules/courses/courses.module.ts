import { forwardRef, Module } from '@nestjs/common';
import { CoursesPublicController } from './controller/acesso_publico.controller';
import { CoursesStudentController } from './controller/acesso_Aluno.controller'; 
import { CoursesInstructorController } from './controller/acesso_Instrutor.controller';

import { CoursesService } from './courses.service';
import { FirebaseAdminModule } from '../firebase-admin/firebase-admin.module';
import { AuthModule } from '../auth/auth.module';
import { NotificaçãoModule } from '../notificação/notificação.module';

@Module({
  imports: [
    FirebaseAdminModule,
    forwardRef(() => AuthModule),
    NotificaçãoModule
  ],
  controllers: [
    CoursesPublicController,    
    CoursesStudentController,   
    CoursesInstructorController 
  ],
  providers: [CoursesService],
  exports: [CoursesService]
})
export class CoursesModule {}
