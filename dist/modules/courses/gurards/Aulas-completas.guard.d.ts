import { CanActivate, ExecutionContext } from "@nestjs/common";
import { FirebaseAdminService } from "src/modules/firebase-admin/firebase-admin.service";
export declare class AulasCompletasGuard implements CanActivate {
    private readonly firebaseAdminService;
    constructor(firebaseAdminService: FirebaseAdminService);
    private get firestore();
    canActivate(context: ExecutionContext): Promise<boolean>;
}
