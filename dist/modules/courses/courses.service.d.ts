import { FirebaseAdminService } from 'src/modules/firebase-admin/firebase-admin.service';
import { createCoursesDto } from './dto/create-courses.dto';
import { UpdateCoursesDto } from './dto/update-courses.dto';
import { Role } from './../auth/roles.decorator';
import { createAulasDto } from './dto/createaulas';
import { updateAulaDto } from './dto/update-aulas.dto';
export declare class CoursesService {
    private readonly firebaseAdminService;
    private readonly logger;
    private readonly cursosCollection;
    private readonly matriculasCollection;
    private readonly aulasSubCollection;
    constructor(firebaseAdminService: FirebaseAdminService);
    private get firestore();
    createCourses(ownerUid: string, data: createCoursesDto): Promise<{
        id: string;
    }>;
    getCoursesByuser(userUid: string): Promise<{
        id: string;
    }[]>;
    updateCourses(id: string, ownerUid: string, data: UpdateCoursesDto, role: Role): Promise<{
        updatedAt: Date;
        title?: string | undefined;
        description?: string | undefined;
        price?: number | undefined;
        published?: boolean | undefined;
        totalAulas?: number | undefined;
        id: string;
    }>;
    deleteCourses(id: string, ownerUid: string, role: Role): Promise<{
        success: boolean;
    }>;
    getAllPublished(): Promise<{
        id: string;
    }[]>;
    getAlunosDoCurso(instrutorUId: string, courseId: string): Promise<{
        id: string;
        userUid: any;
        courseId: any;
        nome: string | undefined;
        email: string | undefined;
    }[]>;
    removerAlunoDoCurso(instrutorUId: string, courseId: string, alunoId: string): Promise<{
        Sucesso: boolean;
    }>;
    forceChangeOwner(courseId: string, novoInstrutorUid: string): Promise<{
        ownerUid: string;
        updatedAt: Date;
        id: string;
    }>;
    matriculasUserCourse(userUid: string, courseId: string): Promise<any>;
    getCourseAulasForUser(userUid: string, courseId: string): Promise<{
        curso: {
            id: string;
            titulo: any;
            progresso: any;
            totalAulas: any;
            aulasConcluidas: any;
            notaFinalCurso: any;
        };
        aulas: {
            id: string;
            titulo: any;
            descricao: any;
            ordem: any;
            tipo: any;
            linkConteudo: any;
            criadaEm: any;
        }[];
    }>;
    createAulas(instrutorUid: string, courseId: string, data: createAulasDto): Promise<{
        id: string;
    }>;
    updateAula(instrutorUId: string, courseId: string, aulaId: string, data: updateAulaDto): Promise<{
        id: string;
    }>;
    concluirAula(userUid: string, courseId: string, aulaId: string): Promise<{
        sucesso: boolean;
        progressoCurso: any;
        aulasConcluidas: number;
        totalAulas: any;
        mensagem: string;
    } | {
        sucesso: boolean;
        progressoCurso: number;
        aulasConcluidas: number;
        totalAulas: any;
        mensagem?: undefined;
    }>;
    deleteAula(instrutorUId: string, courseId: string, aulaId: string): Promise<{
        sucesso: string;
    }>;
}
