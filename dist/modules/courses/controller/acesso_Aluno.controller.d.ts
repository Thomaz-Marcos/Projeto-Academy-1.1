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
            progresso: number;
            aulasConcluidas: number;
            data: string;
        };
        curso: {
            id: string;
            titulo: any;
            materia: string;
            totalAulas: number;
            capa: any;
        };
    }>;
    getAulas(req: AuthRequest, courseId: string): Promise<{
        curso: {
            id: string;
            titulo: any;
            capa: any;
            progresso: any;
            totalAulas: any;
            aulasConcluidas: any;
            notaFinal: any;
        };
        aulas: {
            id: string;
            titulo: any;
            descricao: any;
            ordem: any;
            tipo: any;
            conteudo: any;
            duracao: any;
            concluida: boolean;
        }[];
    }>;
    getAtividades(req: AuthRequest, courseId: string, aulaId: string): Promise<{
        aula: {
            id: string;
            titulo: any;
            descricao: any;
            conteudo: any;
            ordem: any;
            tipo: any;
        };
        atividades: {
            id: string;
            titulo: any;
            descricao: any;
            tipo: any;
            ordem: any;
            pontuacaoMaxima: any;
            opcoes: any;
            status: string;
            notaSua: any;
            tentativas: any;
        }[];
    }>;
    responderAtividade(req: AuthRequest, courseId: string, aulaId: string, atividadeId: string, body: ResponderAtividadeDto): Promise<{
        sucesso: boolean;
        message: string;
        resultado: {
            id: string;
            atividadeId: string;
            status: string;
            notaObtida: number;
            acertou: boolean | null;
            gabarito: any;
            respondidaEm: any;
        };
        progresso: {
            notaAtividades: any;
            notaFinalCurso: number;
        };
    }>;
    concluirAula(req: AuthRequest, courseId: string, aulaId: string): Promise<{
        sucesso: boolean;
        message: string;
        progresso: {
            anterior: any;
            novo: any;
            totalAulas: any;
            concluidas: any;
        };
        aula: {
            id: string;
            status: string;
            concluidaEm?: undefined;
        };
    } | {
        sucesso: boolean;
        message: string;
        progresso: {
            anterior: any;
            novo: number;
            totalAulas: any;
            concluidas: number;
        };
        aula: {
            id: string;
            concluidaEm: string;
            status: string;
        };
    }>;
    criaComentario(req: AuthRequest, body: CreateComentarioDto): Promise<any>;
    getComentariosCurso(courseId: string, limit?: number): Promise<{
        id: string;
        autor: {
            uid: any;
            nome: any;
            foto: any;
        };
        texto: any;
        avaliacao: any;
        data: any;
        editado: boolean;
        editadoEm: any;
    }[]>;
    getComentariosAula(courseId: string, aulaId: string, limit?: number): Promise<{
        id: string;
        autor: {
            uid: any;
            nome: any;
            foto: any;
        };
        texto: any;
        avaliacao: any;
        data: any;
        editado: boolean;
        editadoEm: any;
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
            status: string;
            nota: any;
            duracaoMinutos: any;
        };
        questoes: any[];
    }>;
    respondaProva(req: AuthRequest, courseId: string, provaId: string, body: ResponderProvaDto): Promise<{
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
        boletim: {
            matriculaId: string;
            cursoId: any;
            titulo: string;
            capa: string;
            progresso: string;
            notaFinal: any;
            status: string;
            conclusao: any;
        }[];
    }>;
}
export {};
