import { FirebaseAdminService } from 'src/modules/firebase-admin/firebase-admin.service';
import { createCoursesDto } from './dto/create-courses.dto';
import { UpdateCoursesDto } from './dto/update-courses.dto';
import { Role } from './../auth/roles.decorator';
import { createAulasDto } from './dto/createaulas';
import { updateAulaDto } from './dto/update-aulas.dto';
import { CreateAtividadeDto, UpdateAtividadeDto } from './dto/create-atividade.dto';
import { ResponderAtividadeDto } from './dto/responde-atvidade.dto';
import { CreateProvaDto, CreateQuestaoProvaDto, UpdateProvaDto } from './dto/prova.dto';
import { ResponderProvaDto } from './dto/responder-prova.dto';
import { NotificaçãoService } from '../notificação/notificaçao.service';
export declare class CoursesService {
    private readonly firebaseAdminService;
    private readonly notificaçãoService;
    private readonly logger;
    private readonly cursosCollection;
    private readonly matriculasCollection;
    private readonly aulasSubCollection;
    private readonly atividadeSubCollection;
    private readonly respostasAtividadesCollection;
    private readonly provasSubCollection;
    private readonly questaoProvasSubCollection;
    private readonly respostasProvasCollection;
    private readonly arquivadosCollection;
    constructor(firebaseAdminService: FirebaseAdminService, notificaçãoService: NotificaçãoService);
    private get firestore();
    createCourses(ownerUid: string, data: createCoursesDto): Promise<any>;
    getCoursesByuser(userUid: string): Promise<any>;
    updateCourses(id: string, ownerUid: string, data: UpdateCoursesDto, role: Role): Promise<any>;
    arquivaCourses(instrutorUid: string, courseId: string, role: Role): Promise<{
        sucesso: string;
    }>;
    deletaCourses(id: string, ownerUid: string, role: Role): Promise<{
        sucesso: string;
    }>;
    reativaCourse(courseId: string, ownerUid: string, role: Role): Promise<{
        sucesso: string;
    }>;
    private moverSubDosArquivados;
    getAllPublished(): Promise<any>;
    getAlunosDoCurso(instrutorUId: string, courseId: string): Promise<any[]>;
    arquivaAlunoDoCurso(instrutorUId: string, courseId: string, alunoId: string): Promise<{
        sucesso: boolean;
    }>;
    deletaAlunoDoCurso(instrutorUid: string, courseId: string, alunoId: string): Promise<{
        sucesso: boolean;
    }>;
    reativaAlunoDoCurso(instrutorUid: string, courseId: string, alunoId: string): Promise<{
        sucesso: boolean;
    }>;
    forceChangeOwner(courseId: string, novoInstrutorUid: string): Promise<any>;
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
        aulas: any;
    }>;
    createAulas(instrutorUid: string, courseId: string, data: createAulasDto): Promise<any>;
    updateAula(instrutorUId: string, courseId: string, aulaId: string, data: updateAulaDto): Promise<any>;
    concluirAula(userUid: string, courseId: string, aulaId: string): Promise<any>;
    arquivaAula(instrutorUId: string, courseId: string, aulaId: string, body: updateAulaDto): Promise<{
        sucesso: string;
    }>;
    deletaAula(instrutorUId: string, courseId: string, aulaId: string, body: updateAulaDto): Promise<{
        sucesso: string;
    }>;
    createAtividade(instrutorUId: string, courseId: string, aulaId: string, data: CreateAtividadeDto): Promise<any>;
    updateAtividade(instrutorUId: string, courseId: string, aulaId: string, atividadeId: string, data: UpdateAtividadeDto): Promise<any>;
    arquivaAtividade(instrutorUid: string, courseId: string, aulaId: string, atividadeId: string): Promise<{
        sucesso: string;
    }>;
    reativaAtividade(instrutorUid: string, courseId: string, aulaId: string, atividadeId: string): Promise<{
        sucesso: string;
    }>;
    deleteAtividade(instrutorUId: string, courseId: string, aulaId: string, atividadeId: string): Promise<{
        sucesso: string;
    }>;
    getAtividadesDaAula(userUid: string, courseId: string, aulaId: string): Promise<{
        aula: any;
        atividades: any;
    }>;
    responderAtividade(userUid: string, courseId: string, aulaId: string, atividadeId: string, data: ResponderAtividadeDto): Promise<any>;
    createProva(instrutorUid: string, courseId: string, data: CreateProvaDto): Promise<any>;
    CreateQuestaoProva(instrutorUid: string, courseId: string, provaId: string, data: CreateQuestaoProvaDto): Promise<any>;
    getProvaParaAluno(userUid: string, courseId: string, provaId: string): Promise<{
        prova: any;
        questoes: any;
    }>;
    responderProva(userUid: string, courseId: string, provaId: string, data: ResponderProvaDto): Promise<any>;
    getProvasDoCurso(instrutorUid: string, courseId: string): Promise<{
        cursoId: string;
        provas: any;
    }>;
    getProvasArquivadasDoCurso(instrutorUid: string, courseId: string): Promise<{
        cursoId: string;
        provas: any;
    }>;
    getTodasProvasDoCurso(instrutorUid: string, courseId: string): Promise<{
        courseId: string;
        provas: any;
    }>;
    getProvaComGabarito(instrutorUid: string, courseId: string, provaId: string): Promise<{
        prova: any;
        questoes: any;
    }>;
    updateProva(instrutorUid: string, courseId: string, provaId: string, data: UpdateProvaDto): Promise<any>;
    arquivaProva(instrutorUid: string, courseId: string, provaId: string): Promise<{
        sucesso: string;
    }>;
    reativaProva(instrutorUid: string, courseId: string, provaId: string): Promise<{
        sucesso: string;
    }>;
    deleteProva(instrutorUid: string, courseId: string, provaId: string): Promise<{
        sucesso: string;
    }>;
    getBoletimDoAluno(userUid: string): Promise<any>;
    getRankingDoCurso(instrutorUid: string, courseId: string): Promise<any[]>;
    getBoletimDetalhadoAlunoCurso(userUid: string, courseId: string): Promise<{
        matriculas: {
            id: any;
            courseId: string;
            userUid: string;
            progressoCurso: any;
            totalAulas: any;
            aulasConcluidas: any;
            notaAtividades: any;
            notaProva: any;
            notaFinalCurso: any;
            createdAt: any;
        };
        atividades: any;
        provas: any;
    }>;
}
