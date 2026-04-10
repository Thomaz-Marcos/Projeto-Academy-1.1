import { FirebaseAdminService } from 'src/modules/firebase-admin/firebase-admin.service';
import { createCoursesDto } from './dto/create-courses.dto';
import { UpdateCoursesDto } from './dto/update-courses.dto';
import { Role } from './../auth/roles.decorator';
import { createAulasDto } from './dto/createaulas';
import { AtividadeTipo, CreateAtividadeDto, UpdateAtividadeDto } from './dto/create-atividade.dto';
import { ResponderAtividadeDto } from './dto/responde-atvidade.dto';
import { CreateProvaDto, CreateQuestaoProvaDto, UpdateProvaDto } from './dto/prova.dto';
import { ResponderProvaDto } from './dto/responder-prova.dto';
import { NotificaçãoService } from '../notificação/notificaçao.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CreateComentarioDto, UpdateComentarioDto } from './dto/comentarios.dto';
export declare class CoursesService {
    private readonly firebaseAdminService;
    private readonly notificaçãoService;
    private readonly eventEmitter2;
    matriculasUserCourse(uid: string, courseId: string): void;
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
    private readonly materiasCollection;
    private readonly comentariosSubCollection;
    private readonly avaliacaoSubColletction;
    private readonly FeedbacksCollection;
    private readonly cursoFeedSubCollection;
    private readonly aulaFeedSubCollection;
    constructor(firebaseAdminService: FirebaseAdminService, notificaçãoService: NotificaçãoService, eventEmitter2: EventEmitter2);
    private get firestore();
    private sanitizeCurso;
    private sanitizeComentario;
    private sanitizeCursoPublico;
    private getComentariosCollection;
    private getAvaliacoesCollection;
    private atualizarMediaAvaliacoes;
    createCourses(ownerUid: string, data: createCoursesDto): Promise<any>;
    getCoursesByuser(userUid: string): Promise<{
        materias: {
            materia: string;
            totalCursos: number;
            cursos: any[];
        }[];
    }>;
    private gerarMinhaViewMateriasSync;
    updateCourses(courseId: string, ownerUid: string, data: UpdateCoursesDto, role: Role): Promise<{
        id: string;
        message: string;
    }>;
    arquivaCourses(instrutorUid: string, courseId: string, role: Role): Promise<{
        sucesso: boolean;
        message: string;
    }>;
    deletaCourses(courseId: string, ownerUid: string, role: Role): Promise<{
        sucesso: boolean;
        message: string;
    }>;
    reativaCourse(courseId: string, ownerUid: string, role: Role): Promise<{
        sucesso: boolean;
        message: string;
    }>;
    private deletaCursoArquivado;
    adminForceDeleteArquivado(courseId: string, adminUid: string, role: Role): Promise<{
        sucesso: boolean;
        message: string;
    }>;
    getAllPublished(): Promise<any[]>;
    getAlunosDoCurso(instrutorUid: string, courseId: string): Promise<{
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
    arquivaAlunoDoCurso(instrutorUId: string, courseId: string, alunoId: string): Promise<{
        sucesso: boolean;
    }>;
    deletaAlunoDoCurso(instrutorUid: string, courseId: string, alunoId: string): Promise<{
        sucesso: boolean;
    }>;
    reativaAlunoDoCurso(instrutorUid: string, courseId: string, alunoId: string): Promise<{
        sucesso: boolean;
    }>;
    forceChangeOwner(courseId: string, novoInstrutorUid: string): Promise<{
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
    }>;
    matricularAluno(userUid: string, courseId: string): Promise<{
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
    private gerarMinhaViewMaterias;
    getCourseAulasForUser(userUid: string, courseId: string): Promise<{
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
    createAulas(instrutorUid: string, userRole: string, courseId: string, data: createAulasDto): Promise<any>;
    updateAula(courseId: string, aulaId: string, data: any, ownerUid: string, role: string): Promise<{
        id: string;
        message: string;
    }>;
    concluirAula(userUid: string, courseId: string, aulaId: string): Promise<{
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
    private enviarNotificacaoConclusao;
    deletaAula(instrutorUId: string, role: string, courseId: string, aulaId: string): Promise<{
        sucesso: boolean;
        mensagem: string;
    }>;
    createAtividade(instrutorUId: string, courseId: string, aulaId: string, data: CreateAtividadeDto): Promise<{
        id: string;
        createdAt: Date;
        titulo: string;
        slung?: string;
        descrição: string;
        tipo: AtividadeTipo;
        pontuacaoMaxima: number;
        ordem: number;
        datalimite?: string;
        enunciado?: string;
        opcoes?: string[];
        respostaCorreta?: string;
        pesoNaNota?: number;
    }>;
    updateAtividade(instrutorUid: string, courseId: string, aulaId: string, atividadeId: string, data: UpdateAtividadeDto): Promise<{
        id: string;
    }>;
    deleteAtividade(instrutorUid: string, courseId: string, aulaId: string, atividadeId: string): Promise<{
        sucesso: boolean;
        message: string;
    }>;
    getAtividadesDaAula(userUid: string, role: string, courseId: string, aulaId: string): Promise<{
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
    responderAtividade(userUid: string, courseId: string, aulaId: string, atividadeId: string, data: ResponderAtividadeDto): Promise<{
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
    createProva(instrutorUid: string, courseId: string, data: CreateProvaDto): Promise<any>;
    CreateQuestaoProva(instrutorUid: string, courseId: string, provaId: string, data: CreateQuestaoProvaDto): Promise<{
        id: string;
    }>;
    getProvaParaAluno(userUid: string, courseId: string, provaId: string): Promise<{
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
    responderProva(userUid: string, courseId: string, provaId: string, data: ResponderProvaDto): Promise<{
        id: string;
        mensagem: string;
        nota: number;
        total: any;
    }>;
    getProvaComGabarito(instrutorUid: string, courseId: string, provaId: string): Promise<{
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
    updateProva(instrutorUid: string, courseId: string, provaId: string, data: UpdateProvaDto): Promise<{
        id: string;
    }>;
    deleteProva(instrutorUid: string, courseId: string, provaId: string): Promise<{
        sucesso: string;
    }>;
    getBoletimDoAluno(userUid: string): Promise<{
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
    getRankingDoCurso(instrutorUid: string, courseId: string): Promise<{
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
    getBoletimDetalhadoAlunoCurso(userUid: string, courseId: string): Promise<{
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
    getAllMaterias(): Promise<{
        nome: any;
    }[]>;
    getCoursesByMateria(materia: string): Promise<any[]>;
    moveCurso(nomeAtual: string, novoNome: string): Promise<{
        success: boolean;
        message: string;
    }>;
    renomearMateria(materiaId: string, novoNome: string): Promise<{
        sucesso: boolean;
        mensagem: string;
    }>;
    criaComentario(userUid: string, data: CreateComentarioDto): Promise<any>;
    getComentarios(courseId: string, aulaId?: string, limit?: number): Promise<{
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
    editarComentario(courseId: string, aulaId: string | null, comentarioId: string, userUid: string, data: UpdateComentarioDto): Promise<{
        isEdited: boolean;
        comentario: string;
        avaliação?: number;
        id: string;
    }>;
    deletaComentario(courseId: string, aulaId: string | null, comentarioId: string, userUid: string, role: string): Promise<{
        sucesso: boolean;
    }>;
    cursosDoInstrutor(userUid: string): Promise<{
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
