import { Module} from "@nestjs/common";
import { NotificaçãoService } from "./notificaçao.service";
import { FirebaseAdminModule } from "../firebase-admin/firebase-admin.module";


@Module({
    imports: [FirebaseAdminModule],
    providers:[NotificaçãoService],
    exports:[NotificaçãoService],
})
export class NotificaçãoModule {}