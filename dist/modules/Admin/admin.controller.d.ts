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
    setInstrutor(body: SetRoleDto): Promise<{
        sucesso: boolean;
        uid: string;
        email: string | undefined;
        cargoAnterior: any;
        cargoAtual: "Estudante" | "Instrutor" | "ADMIN";
        mensagem: string;
    }>;
    deleteUser(uid: string): Promise<{
        success: boolean;
        uid: string;
    }>;
    setAdmin(body: SetRoleDto): Promise<{
        sucesso: boolean;
        uid: string;
        email: string | undefined;
        cargoAnterior: any;
        cargoAtual: "Estudante" | "Instrutor" | "ADMIN";
        mensagem: string;
    }>;
    setEstudante(body: SetRoleDto): Promise<{
        sucesso: boolean;
        uid: string;
        email: string | undefined;
        cargoAnterior: any;
        cargoAtual: "Estudante" | "Instrutor" | "ADMIN";
        mensagem: string;
    }>;
    mudarInstrutor(courseId: string, body: ChangeInstructorDto): Promise<{
        success: boolean;
        curso: {
            success: boolean;
            message: string;
            curso: {
                id: string;
                titulo: any;
                descricao: any;
                professor: any;
                novoOwnerUid: string;
                status: any;
                published: any;
                totalAulas: any;
                createdAt: any;
                updatedAt: string;
            };
        };
    }>;
    getDashboard(): Promise<{
        totalMatriculas: any;
        cursosPopulares: never[];
        retencaoMedia: number;
        distribuicaoProgresso: {
            faixa0a25Snap: number;
            faixa26a50Snap: number;
            faixa51a75Snap: number;
            faixa76a99Snap: number;
            faixa100Snap: number;
        };
        totalExclusoes: number;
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
    banirUsuario(uid: string, banir: boolean): Promise<{
        sucesso: boolean;
        uid: string;
        email: string | undefined;
        status: string;
        mensagem: string;
    }>;
}
