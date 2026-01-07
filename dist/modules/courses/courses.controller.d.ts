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
import { CreateComentarioDto, UpdateComentarioDto } from './dto/comentarios.dto';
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
    getCursosDisponiveis(): Promise<any[]>;
    getMyCourses(req: AuthRequest): Promise<{
        id: string;
    }[]>;
    create(req: AuthRequest, body: createCoursesDto): Promise<any>;
    update(req: AuthRequest, id: string, body: UpdateCoursesDto): Promise<any>;
    remove(req: AuthRequest, id: string): Promise<{
        sucesso: boolean;
        message: string;
    }>;
    arquivaCourse(req: AuthRequest, id: string): Promise<{
        sucesso: boolean;
        message: string;
    }>;
    reativaCourse(req: AuthRequest, id: string): Promise<{
        sucesso: boolean;
        message: string;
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
    getAlunos(req: AuthRequest, courseId: string): Promise<{
        id: string;
        userUid: any;
        courseId: any;
        nome: string | undefined;
        email: string | undefined;
    }[]>;
    arquivaAluno(req: AuthRequest, courseId: string, alunoUidParam: string, alunoUidBody?: string): Promise<{
        sucesso: boolean;
    }>;
    reativaAluno(req: AuthRequest, courseId: any, alunoUid: string): Promise<{
        sucesso: boolean;
    }>;
    romoverAluno(req: AuthRequest, courseId: string, alunoUid: string): Promise<{
        sucesso: boolean;
    }>;
    createAula(req: AuthRequest, courseId: string, body: createAulasDto): Promise<{
        id: string;
    }>;
    concluirAula(req: any, courseId: string, aulaId: string): Promise<{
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
    updateAula(req: AuthRequest, courseId: string, aulaId: string, body: updateAulaDto): Promise<{
        id: string;
    }>;
    deleteAula(req: AuthRequest, courseId: string, aulaId: string, body: updateAulaDto): Promise<{
        sucesso: string;
    }>;
    createAtividade(req: AuthRequest, courseId: string, aulaId: string, body: CreateAtividadeDto): Promise<{
        id: string;
    }>;
    updateAtividade(req: AuthRequest, courseId: string, aulaId: string, atividadeId: string, body: UpdateAtividadeDto): Promise<{
        id: string;
    }>;
    deleleAtividade(req: AuthRequest, courseId: string, aulaId: string, atividadeId: string): Promise<{
        sucesso: string;
    }>;
    getAtividade(req: AuthRequest, courseId: string, aulaId: string): Promise<{
        aula: any;
        atividades: any[];
    }>;
    responderAtividade(req: AuthRequest, courseId: string, aulaId: string, atividadeId: string, body: ResponderAtividadeDto): Promise<any>;
    createProva(req: AuthRequest, courseId: string, body: CreateProvaDto): Promise<{
        id: string;
    }>;
    createQuestaoProva(req: AuthRequest, courseId: string, provaId: string, body: CreateQuestaoProvaDto): Promise<{
        id: string;
    }>;
    getProvasdoCursos(req: AuthRequest, courseId: string): Promise<{
        cursoId: string;
        provas: any[];
    }>;
    getProvasArquivadasDoCurso(req: AuthRequest, courseId: string): Promise<{
        cursoId: string;
        provas: any[];
    }>;
    getTodasProvasDoCurso(req: AuthRequest, courseId: string): Promise<{
        courseId: string;
        provas: any[];
    }>;
    getProvaParaAluno(req: AuthRequest, courseId: string, provaId: string): Promise<{
        prova: any;
        questoes: any[];
    }>;
    responderProva(req: AuthRequest, courseId: string, provaId: string, body: ResponderProvaDto): Promise<any>;
    getProvaComGabarito(req: AuthRequest, courseId: string, provaId: string): Promise<{
        prova: any;
        questoes: {
            id: string;
            enunciado: any;
            tipo: any;
            opcoes: any;
            respostaCorreta: any;
            pontuação: any;
        }[];
    }>;
    updateProva(req: AuthRequest, courseId: string, provaId: string, body: UpdateProvaDto): Promise<{
        id: string;
    }>;
    deletaProva(req: AuthRequest, courseId: string, provaId: string): Promise<{
        sucesso: string;
    }>;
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
    getRankingCurso(req: AuthRequest, courseId: string): Promise<{
        matriculasId: string;
        userUid: any;
        nome: string | undefined;
        progressoCurso: any;
        notaAtividades: any;
        notaProva: any;
        notaFinalCurso: any;
        createdAt: any;
        posição: number;
    }[]>;
    getBoletimDetalhadoAlunoCurso(req: AuthRequest, courseId: string, userId: string): Promise<{
        matriculas: {
            id: string;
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
        atividades: {
            id: any;
            atividadeId: any;
            respostaAluno: any;
            correta: any;
            notaObtida: any;
            pesoNaNota: any;
            respondidaEm: any;
        }[];
        provas: {
            id: string;
            provaId: any;
            notaObtida: any;
            pontuaçãoMaxima: any;
            respondidaEm: any;
            detalhes: any;
        }[];
    }>;
    getmaterias(): Promise<{
        id: string;
    }[]>;
    getCursosPorMateria(materia: string): Promise<{
        id: string;
    }[]>;
    criaComentario(req: AuthRequest, body: CreateComentarioDto): Promise<any>;
    getComentariosCurso(courseId: string, limit?: number): Promise<{
        id: string;
    }[]>;
    getComentariosAula(courseId: string, aulaId: string, limit?: number): Promise<{
        id: string;
    }[]>;
    editarComentarioCurso(req: AuthRequest, courseId: string, comentarioId: string, body: UpdateComentarioDto): Promise<{
        comentario: string;
        avaliação?: number;
        id: string;
    }>;
    editarComentarioAula(req: AuthRequest, courseId: string, aulaId: string, comentarioId: string, body: UpdateComentarioDto): Promise<{
        comentario: string;
        avaliação?: number;
        id: string;
    }>;
    deltaComentarioCurso(req: AuthRequest, courseId: string, comentarioId: string): Promise<{
        sucesso: boolean;
    }>;
    deletaComentarioAula(req: AuthRequest, courseId: string, aulaId: string, comentarioId: string): Promise<{
        sucesso: boolean;
    }>;
}
export {};
