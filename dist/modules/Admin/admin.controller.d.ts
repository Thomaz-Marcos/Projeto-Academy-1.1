import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { CoursesService } from './../courses/courses.service';
import { AdminService } from './admin.service';
export declare class AdminController {
    private readonly firebaseAdmin;
    private readonly coursesService;
    private readonly adminService;
    constructor(firebaseAdmin: FirebaseAdminService, coursesService: CoursesService, adminService: AdminService);
    bootstrapAdmin(uid: string): Promise<{
        success: boolean;
        uid: string;
        role: string;
    }>;
    setInstructor(body: {
        uid: string;
    }): Promise<{
        success: boolean;
        uid: string;
        role: string;
    }>;
    setUser(body: {
        uid: string;
    }): Promise<{
        success: boolean;
        uid: string;
        role: string;
    }>;
    deleteUser(uid: string): Promise<{
        success: boolean;
        uid: string;
    }>;
    setAdmin(body: {
        uid: string;
    }): Promise<{
        success: boolean;
        uid: string;
        role: string;
    }>;
    mudarInstrutor(courseId: string, novoInstrutorUid: string): Promise<{
        success: boolean;
        curso: any;
    }>;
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
