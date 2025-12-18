import { FirebaseAdminService } from "../firebase-admin/firebase-admin.service";
import { CoursesService } from "../courses/courses.service";
export declare class AdminService {
    private readonly firebaseAdmin;
    private readonly coursesService;
    constructor(firebaseAdmin: FirebaseAdminService, coursesService: CoursesService);
    getDashboard(): Promise<{
        totalMatriculas: any;
        cursosPopulares: any;
        retencaoMedia: number;
        distribuicaoProgresso: {
            faixa0a25Snap: any;
            faixa26a50Snap: any;
            faixa51a75Snap: any;
            faixa76a99Snap: any;
            faixa100Snap: any;
        };
        timestamp: string;
    }>;
}
