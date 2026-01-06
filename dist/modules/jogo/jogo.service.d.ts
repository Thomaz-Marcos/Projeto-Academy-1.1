import { FirebaseAdminService } from "../firebase-admin/firebase-admin.service";
export declare class JogoService {
    private readonly firebase;
    private readonly logger;
    constructor(firebase: FirebaseAdminService);
    handleAulaConcluida(payload: {
        userUid: string;
        courseId: string;
    }): Promise<void>;
}
