import { CoursesService } from './courses.service';
import { Request } from 'express';
import { createCoursesDto } from './dto/create-courses.dto';
import { UpdateCoursesDto } from './dto/update-courses.dto';
import { createAulasDto } from './dto/createaulas';
import { updateAulaDto } from './dto/update-aulas.dto';
import { CreateAtividadeDto, UpdateAtividadeDto } from './dto/create-atividade.dto';
import { ResponderAtividadeDto } from './dto/responde-atvidade.dto';
import { CreateProvaDto, CreateQuestaoProvaDto, UpdateProvaDto } from './dto/prova.dto';
import { ResponderProvaDto } from './dto/responder-prova.dto';
interface AuthRequest extends Request {
    user: {
        uid: string;
        [key: string]: any;
    };
}
export declare class CoursesController {
    private readonly coursesService;
    Logger: any;
    constructor(coursesService: CoursesService);
    getAvailableCourses(): Promise<any>;
    getMyCourses(req: AuthRequest): Promise<any>;
    create(req: AuthRequest, body: createCoursesDto): Promise<any>;
    update(req: AuthRequest, id: string, body: UpdateCoursesDto): Promise<any>;
    remove(req: AuthRequest, id: string): Promise<{
        sucesso: string;
    }>;
    arquivaCourse(req: AuthRequest, id: string): Promise<{
        sucesso: string;
    }>;
    reativaCourse(req: AuthRequest, id: string): Promise<{
        sucesso: string;
    }>;
    matricular(req: AuthRequest, courseId: string): Promise<any>;
    getAulas(req: AuthRequest, courseId: string): Promise<{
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
    getAlunos(req: AuthRequest, courseId: string): Promise<any[]>;
    arquivaAluno(req: AuthRequest, courseId: string, alunoUidParam: string, alunoUidBody?: string): Promise<{
        sucesso: boolean;
    }>;
    reativaAluno(req: AuthRequest, courseId: any, alunoUid: string): Promise<{
        sucesso: boolean;
    }>;
    romoverAluno(req: AuthRequest, courseId: string, alunoUid: string): Promise<{
        sucesso: boolean;
    }>;
    createAula(req: AuthRequest, courseId: string, body: createAulasDto): Promise<any>;
    concluirAula(req: any, courseId: string, aulaId: string): Promise<any>;
    updateAula(req: AuthRequest, courseId: string, aulaId: string, body: updateAulaDto): Promise<any>;
    deleteAula(req: AuthRequest, courseId: string, aulaId: string, body: updateAulaDto): Promise<{
        sucesso: string;
    }>;
    createAtividade(req: AuthRequest, courseId: string, aulaId: string, body: CreateAtividadeDto): Promise<any>;
    updateAtividade(req: AuthRequest, courseId: string, aulaId: string, atividadeId: string, body: UpdateAtividadeDto): Promise<any>;
    deleleAtividade(req: AuthRequest, courseId: string, aulaId: string, atividadeId: string): Promise<{
        sucesso: string;
    }>;
    arquivaAtividade(req: AuthRequest, courseId: string, aulaId: string, atividadeId: string): Promise<{
        sucesso: string;
    }>;
    reativaAtividade(req: AuthRequest, courseId: string, aulaId: string, atividadeId: string): Promise<{
        sucesso: string;
    }>;
    getAtividade(req: AuthRequest, courseId: string, aulaId: string): Promise<{
        aula: any;
        atividades: any;
    }>;
    responderAtividade(req: AuthRequest, courseId: string, aulaId: string, atividadeId: string, body: ResponderAtividadeDto): Promise<any>;
    createProva(req: AuthRequest, courseId: string, body: CreateProvaDto): Promise<any>;
    createQuestaoProva(req: AuthRequest, courseId: string, provaId: string, body: CreateQuestaoProvaDto): Promise<any>;
    getProvasdoCursos(req: AuthRequest, courseId: string): Promise<{
        cursoId: string;
        provas: any;
    }>;
    getProvasArquivadasDoCurso(req: AuthRequest, courseId: string): Promise<{
        cursoId: string;
        provas: any;
    }>;
    getTodasProvasDoCurso(req: AuthRequest, courseId: string): Promise<{
        courseId: string;
        provas: any;
    }>;
    getProvaParaAluno(req: AuthRequest, courseId: string, provaId: string): Promise<{
        prova: any;
        questoes: any;
    }>;
    responderProva(req: AuthRequest, courseId: string, provaId: string, body: ResponderProvaDto): Promise<any>;
    getProvaComGabarito(req: AuthRequest, courseId: string, provaId: string): Promise<{
        prova: any;
        questoes: any;
    }>;
    updateProva(req: AuthRequest, courseId: string, provaId: string, body: UpdateProvaDto): Promise<any>;
    deletaProva(req: AuthRequest, courseId: string, provaId: string): Promise<{
        sucesso: string;
    }>;
    arquivaProva(req: AuthRequest, courseId: string, provaId: string): Promise<{
        sucesso: string;
    }>;
    reativarProva(req: AuthRequest, courseId: string, provaId: string): Promise<{
        sucesso: string;
    }>;
    getMeuBoletim(req: AuthRequest): Promise<any>;
    getRankingCurso(req: AuthRequest, courseId: string): Promise<any[]>;
    getBoletimDetalhadoAlunoCurso(req: AuthRequest, courseId: string, userId: string): Promise<{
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
export {};
