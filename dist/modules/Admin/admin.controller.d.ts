import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { CoursesService } from './../courses/courses.service';
import { AdminService } from './admin.service';
import type { AuthRequest } from '../auth/auth-request.interface';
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
        curso: {
            ownerUid: string;
            updatedAt: Date;
            id: string;
        };
    }>;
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
    deleteArquivadosDefinitivos(req: AuthRequest, id: string): Promise<{
        sucesso: boolean;
        message: string;
    }>;
    renomearmateria(nomeAual: string, novoNome: string): Promise<{
        success: boolean;
        message: string;
    }>;
    deleteMateria(req: AuthRequest, id: string): Promise<{
        message: string;
    }>;
}
