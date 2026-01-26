import { FirebaseAdminService } from "../firebase-admin/firebase-admin.service";
import { CoursesService } from "../courses/courses.service";
import { Role } from "../auth/roles.decorator";
export declare class AdminService {
    private readonly firebaseAdmin;
    private readonly coursesService;
    private readonly logger;
    private readonly materiasCollection;
    constructor(firebaseAdmin: FirebaseAdminService, coursesService: CoursesService);
    private get db();
    moveMateria(nomeAtual: string, novoNome: string): Promise<{
        success: boolean;
        message: string;
    }>;
    deletaCursoArquivado(courseId: string, ownerUid: string, role: Role): Promise<{
        sucesso: boolean;
        message: string;
    }>;
    deleteMateriaCompleta(materiaId: string, userRole: string): Promise<{
        message: string;
    }>;
    private deleteCursoRecursivo;
    private deleteSubCollection;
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
        totalExclusoes: number;
        timestamp: string;
    }>;
    listaUsuario(maxResults?: number, nextPageToken?: string): Promise<{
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
    promoverUsuario(uid: string, novoCargo: 'Estudante' | 'Instrutor' | 'ADMIN'): Promise<{
        sucesso: boolean;
        uid: string;
        email: string | undefined;
        cargoAnterior: any;
        cargoAtual: "Estudante" | "Instrutor" | "ADMIN";
        mensagem: string;
    }>;
}
