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
        timestamp: string;
    }>;
}
