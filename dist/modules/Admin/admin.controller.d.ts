import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { CoursesService } from './../courses/courses.service';
import { AdminService } from './admin.service';
import type { AuthRequest } from '../auth/auth-request.interface';
import { SetRoleDto, ChangeInstructorDto, RenameMateriaDto } from './admin.dto';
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
    setInstructor(body: SetRoleDto): Promise<{
        success: boolean;
        uid: string;
        role: string;
    }>;
    deleteUser(uid: string): Promise<{
        success: boolean;
        uid: string;
    }>;
    setAdmin(body: SetRoleDto): Promise<{
        success: boolean;
        uid: string;
        role: string;
    }>;
    mudarInstrutor(courseId: string, body: ChangeInstructorDto): Promise<{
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
    renomearmateria(nomeAual: string, body: RenameMateriaDto): Promise<{
        success: boolean;
        message: string;
    }>;
    deleteMateria(req: AuthRequest, id: string): Promise<{
        message: string;
    }>;
    listaUsuarios(limit?: number, paginaToken?: string): Promise<{
        usuarios: {
            uid: string;
            email: string | undefined;
            nome: string | undefined;
            foto: string | undefined;
            cargo: any;
            status: string;
            UltimoLogin: string;
            dataCriacao: string;
        }[];
        proximaPagina: string | undefined;
    }>;
}
