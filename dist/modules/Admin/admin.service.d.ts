import { FirebaseAdminService } from "../firebase-admin/firebase-admin.service";
import { CoursesService } from "../courses/courses.service";
export declare class AdminService {
    private readonly firebaseAdmin;
    private readonly coursesService;
    constructor(firebaseAdmin: FirebaseAdminService, coursesService: CoursesService);
    getDashboard(): Promise<{
        totalMatriculas: number;
        cursosPopulares: {
            id: string;
            title: any;
            matriculasCount: any;
            totalAulas: any;
        }[];
        retencaoMedia: number;
        distribuicaoProgresso: {
            faixa0a25Snap: number;
            faixa26a50Snap: number;
            faixa51a75Snap: number;
            faixa76a99Snap: number;
            faixa100Snap: number;
        };
        timestamp: string;
    }>;
}
