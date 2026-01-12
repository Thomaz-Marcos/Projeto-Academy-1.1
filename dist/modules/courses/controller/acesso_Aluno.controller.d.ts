import { CoursesService } from '../courses.service';
import { Request } from 'express';
import { CreateComentarioDto, UpdateComentarioDto } from '../dto/comentarios.dto';
import { ResponderAtividadeDto } from '../dto/responde-atvidade.dto';
import { ResponderProvaDto } from '../dto/responder-prova.dto';
interface AuthRequest extends Request {
    user: {
        uid: string;
        role: string;
        [key: string]: any;
    };
}
export declare class CoursesStudentController {
    private readonly coursesService;
    constructor(coursesService: CoursesService);
    getMyCourses(req: AuthRequest): Promise<{
        id: string;
        titulo: any;
        descricao: any;
        capa: any;
    }[]>;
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
    getAtividades(req: AuthRequest, courseId: string, aulaId: string): Promise<{
        aula: any;
        atividades: any[];
    }>;
    responderAtividade(req: AuthRequest, courseId: string, aulaId: string, atividadeId: string, body: ResponderAtividadeDto): Promise<any>;
    concluirAula(req: AuthRequest, courseId: string, aulaId: string): Promise<{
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
    criaComentario(req: AuthRequest, body: CreateComentarioDto): Promise<any>;
    getComentariosCurso(courseId: string, limit?: number): Promise<{
        createdAt: any;
        id: string;
    }[]>;
    getComentariosAula(courseId: string, aulaId: string, limit?: number): Promise<{
        createdAt: any;
        id: string;
    }[]>;
    editarComentario(req: AuthRequest, courseId: string, comentariosId: string, body: UpdateComentarioDto, aulaId?: string): Promise<{
        isEdited: boolean;
        comentario: string;
        avaliação?: number;
        id: string;
    }>;
    deletaComentario(req: AuthRequest, courseId: string, comentariosId: string, aulaId?: string): Promise<{
        sucesso: boolean;
    }>;
    getProvaParaAluno(req: AuthRequest, courseId: string, provaId: string): Promise<{
        prova: {
            id: string;
            titulo: any;
            descricao: any;
            duracaoMinutos: any;
            requisitoAulaId: any;
        };
        questoes: {
            id: string;
            enunciado: any;
            tipo: any;
            opcoes: any;
        }[];
    }>;
    responderProva(req: AuthRequest, courseId: string, provaId: string, body: ResponderProvaDto): Promise<any>;
    getMeuBoletim(req: AuthRequest): Promise<{
        id: string;
        courseId: any;
        courseTitle: any;
        progressoCurso: any;
        notaAtividades: any;
        notaProvas: any;
        notaFinalCurso: any;
        createdAt: any;
    }[]>;
}
export {};
