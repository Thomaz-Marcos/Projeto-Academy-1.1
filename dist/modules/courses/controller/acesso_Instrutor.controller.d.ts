import { CoursesService } from '../courses.service';
import { Request } from 'express';
import { createCoursesDto } from '../dto/create-courses.dto';
import { UpdateCoursesDto } from '../dto/update-courses.dto';
import { createAulasDto } from '../dto/createaulas';
import { updateAulaDto } from '../dto/update-aulas.dto';
import { CreateProvaDto, CreateQuestaoProvaDto } from '../dto/prova.dto';
import { CreateAtividadeDto, UpdateAtividadeDto } from '../dto/create-atividade.dto';
interface AuthRequest extends Request {
    user: {
        uid: string;
        role: string;
        [key: string]: any;
    };
}
export declare class CoursesInstructorController {
    private readonly coursesService;
    constructor(coursesService: CoursesService);
    create(req: AuthRequest, body: createCoursesDto): Promise<any>;
    update(req: AuthRequest, id: string, body: UpdateCoursesDto): Promise<{
        id: string;
        message: string;
    }>;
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
    createAula(req: AuthRequest, courseId: string, body: createAulasDto): Promise<any>;
    deleteAula(req: AuthRequest, courseId: string, aulaId: string): Promise<{
        sucesso: boolean;
        mensagem: string;
    }>;
    updateAula(req: AuthRequest, courseId: string, aulaId: string, body: updateAulaDto): Promise<{
        id: string;
        message: string;
    }>;
    createAtividade(req: AuthRequest, courseId: string, aulaId: string, body: CreateAtividadeDto): Promise<{
        id: string;
        createdAt: Date;
        titulo: string;
        slung?: string;
        descrição: string;
        tipo: import("../dto/create-atividade.dto").AtividadeTipo;
        pontuacaoMaxima: number;
        ordem: number;
        datalimite?: string;
        enunciado?: string;
        opcoes?: string[];
        respostaCorreta?: string;
        pesoNaNota?: number;
    }>;
    UpdateAtividade(req: AuthRequest, courseId: string, aulaId: string, atividadeId: string, body: UpdateAtividadeDto): Promise<{
        id: string;
    }>;
    deletaAtividade(req: AuthRequest, courseId: string, aulaId: string, atividadeId: string): Promise<{
        sucesso: boolean;
        message: string;
    }>;
    createProva(req: AuthRequest, courseId: string, body: CreateProvaDto): Promise<any>;
    createQuestaoProva(req: AuthRequest, courseId: string, provaId: string, body: CreateQuestaoProvaDto): Promise<{
        id: string;
    }>;
    getProvaComGabarito(req: AuthRequest, courseId: string, provaId: string): Promise<{
        prova: {
            id: string;
        };
        questoes: {
            id: string;
            enunciado: any;
            tipo: any;
            opcoes: any;
            respostaCorreta: any;
            pontuacaoMaxima: any;
            pesoNaNota: any;
        }[];
    }>;
    getAlunos(req: AuthRequest, courseId: string): Promise<{
        id: string;
        userUid: any;
        nome: any;
        email: any;
        progresso: number;
        notaFinal: string;
        aulasConcluidas: any;
        status: string;
        matriculadoEm: string | null;
        isDeleted: boolean;
        deletedBy: any;
    }[]>;
    getMeusCursos(req: AuthRequest): Promise<{
        id: string;
        internoId: any;
        titulo: any;
        descricao: any;
        materia: any;
        professor: any;
        status: any;
        published: any;
        totalAulas: any;
        totalAlunos: number;
        criadoEm: any;
        arquivadoEm: any;
    }[]>;
}
export {};
