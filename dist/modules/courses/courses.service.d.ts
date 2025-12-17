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
export declare class CoursesService {
    private readonly firebaseAdminService;
    private readonly logger;
    private readonly cursosCollection;
    private readonly matriculasCollection;
    private readonly aulasSubCollection;
    private readonly atividadeSubCollection;
    private readonly respostasAtividadesCollection;
    private readonly provasSubCollection;
    private readonly questaoProvasSubCollection;
    private readonly respostasProvasCollection;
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
        titulo?: string | undefined;
        descrição?: string | undefined;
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
    deleteAula(instrutorUId: string, courseId: string, aulaId: string, body: updateAulaDto): Promise<{
        sucesso: string;
    }>;
    createAtividade(instrutorUId: string, courseId: string, aulaId: string, data: CreateAtividadeDto): Promise<{
        id: string;
    }>;
    updateAtividade(instrutorUId: string, courseId: string, aulaId: string, atividadeId: string, data: UpdateAtividadeDto): Promise<{
        id: string;
    }>;
    deleteAtividade(instrutorUId: string, courseId: string, aulaId: string, atividadeId: string): Promise<{
        sucesso: string;
    }>;
    getAtividadesDaAula(userUid: string, courseId: string, aulaId: string): Promise<{
        aula: any;
        atividades: any[];
    }>;
    responderAtividade(userUid: string, courseId: string, aulaId: string, atividadeId: string, data: ResponderAtividadeDto): Promise<any>;
    createProva(instrutorUid: string, courseId: string, data: CreateProvaDto): Promise<{
        id: string;
    }>;
    CreateQuestaoProva(instrutorUid: string, courseId: string, provaId: string, data: CreateQuestaoProvaDto): Promise<{
        id: string;
    }>;
    getProvaParaAluno(userUid: string, courseId: string, provaId: string): Promise<{
        prova: any;
        questoes: any[];
    }>;
    responderProva(userUid: string, courseId: string, provaId: string, data: ResponderProvaDto): Promise<any>;
    getProvaComGabarito(instrutorUid: string, courseId: string, provaId: string): Promise<{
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
    updateProva(instrutorUid: string, courseId: string, provaId: string, data: UpdateProvaDto): Promise<{
        id: string;
    }>;
    deleteProva(instrutorUid: string, courseId: string, provaId: string): Promise<{
        sucesso: string;
    }>;
    getBoletimDoAluno(userUid: string): Promise<{
        id: string;
        courseId: any;
        courseTitle: any;
        progressoCurso: any;
        notaAtividades: any;
        notaProvas: any;
        notaFinalCurso: any;
        createdAt: any;
    }[]>;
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
}
