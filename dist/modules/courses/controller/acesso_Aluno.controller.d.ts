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
        materias: {
            materia: string;
            totalCursos: number;
            cursos: any[];
        }[];
    }>;
    matricular(req: AuthRequest, courseId: string): Promise<{
        sucesso: boolean;
        message: string;
        matricula?: undefined;
        curso?: undefined;
    } | {
        sucesso: boolean;
        message: string;
        matricula: {
            id: string;
            status: string;
            criadoEm: Date;
        };
        curso: {
            id: string;
            titulo: any;
            materia: string;
            totalAulas: number;
        };
    }>;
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
        aulasConcluidas: any;
        totalAulas: any;
        mensagem: string;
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
    responderProva(req: AuthRequest, courseId: string, provaId: string, body: ResponderProvaDto): Promise<{
        userUid: string;
        matriculaId: string;
        courseId: string;
        provaId: string;
        respostas: string[];
        detalhes: any[];
        notaObtida: number;
        pontuacaoMaxima: any;
        respondidaEm: Date;
        id: string;
    }>;
    getMeuBoletim(req: AuthRequest): Promise<{
        id: string;
        courseId: string;
        courseTitle: any;
        progressoCurso: any;
        notaAtividades: any;
        notaProvas: any;
        notaFinalCurso: any;
        createdAt: any;
    }[]>;
}
export {};
