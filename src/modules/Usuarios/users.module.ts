import { Module } from "@nestjs/common";
import { UsersService } from "./users.service";
import { UsersController } from "./users.controller";
import { FirebaseAdminModule } from "../firebase-admin/firebase-admin.module";
import { AuthModule } from "../auth/auth.module";

@Module({
    imports:[FirebaseAdminModule,AuthModule],
    controllers:[UsersController],
    providers:[UsersService],
    exports:[UsersService],
})
export class UsersModule{}
