import { Module } from "@nestjs/common";
import { JogoService} from './jogo.service';
import { FirebaseAdminModule } from "../firebase-admin/firebase-admin.module";

@Module ({
    imports: [FirebaseAdminModule],
    providers:[JogoService],
    exports:[JogoService],
})
export class jogoModule {}