import { forwardRef, Module } from "@nestjs/common";
import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";
import { FirebaseAdminModule } from "../firebase-admin/firebase-admin.module";
import { CoursesModule } from "../courses/courses.module"; 
import { AuthModule } from "../auth/auth.module";

@Module({
    imports:[
        FirebaseAdminModule,CoursesModule,forwardRef(() => AuthModule)
    ],
    controllers:[AdminController],
    providers:[AdminService],
    exports:[AdminService],
})
export class AdminModule {}