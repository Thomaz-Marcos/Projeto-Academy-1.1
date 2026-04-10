"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CoursesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoursesService = void 0;
const common_1 = require("@nestjs/common");
const firebase_admin_service_1 = require("../firebase-admin/firebase-admin.service");
const notifica_ao_service_1 = require("../notifica\u00E7\u00E3o/notifica\u00E7ao.service");
const event_emitter_1 = require("@nestjs/event-emitter");
const admin = __importStar(require("firebase-admin"));
let CoursesService = CoursesService_1 = class CoursesService {
    firebaseAdminService;
    notificaçãoService;
    eventEmitter2;
    matriculasUserCourse(uid, courseId) {
        throw new Error('Method not implemented.');
    }
    logger = new common_1.Logger(CoursesService_1.name);
    cursosCollection = 'Cursos';
    matriculasCollection = 'Matriculas';
    aulasSubCollection = 'Aulas';
    atividadeSubCollection = 'Atividade';
    respostasAtividadesCollection = "respontas de Atividade";
    provasSubCollection = 'Provas';
    questaoProvasSubCollection = 'Questoes';
    respostasProvasCollection = 'Respontas de provas';
    arquivadosCollection = 'Arquivados';
    materiasCollection = 'Materia';
    comentariosSubCollection = 'Comentarios';
    avaliacaoSubColletction = 'Avaliacoes';
    FeedbacksCollection = 'Feedbacks';
    cursoFeedSubCollection = 'CursoFeed';
    aulaFeedSubCollection = 'AulaFeed';
    constructor(firebaseAdminService, notificaçãoService, eventEmitter2) {
        this.firebaseAdminService = firebaseAdminService;
        this.notificaçãoService = notificaçãoService;
        this.eventEmitter2 = eventEmitter2;
    }
    get firestore() {
        return this.firebaseAdminService.getFirebase();
    }
    sanitizeCurso(snap) {
        const data = snap.data() || {};
        const { ownerUid, deleted, id, updatedAt, published, ...rest } = data;
        const formattedData = Object.keys(rest).reduce((acc, key) => {
            const value = rest[key];
            if (value && typeof value === 'object' && typeof value.toDate === 'function') {
                acc[key] = value.toDate();
            }
            else {
                acc[key] = value;
            }
            return acc;
        }, {});
        return {
            id: snap.id,
            materia: snap.ref.path.includes(this.materiasCollection)
                ? snap.ref.parent.parent?.id || 'Geral'
                : 'Geral',
            ...formattedData,
            professor: data.professor || 'Instrutor desconhecido',
        };
    }
    sanitizeComentario(doc) {
        const data = doc.data();
        const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt);
        const updatedAt = data.updatedAt?.toDate ? data.updatedAt.toDate() : null;
        return {
            id: doc.id,
            autor: {
                uid: data.userUid,
                nome: data.userName || 'Usuário',
                foto: data.userPhoto || null
            },
            texto: data.comentario,
            avaliacao: data.avaliacao || null,
            data: createdAt.toISOString(),
            editado: !!data.isEdited,
            editadoEm: updatedAt?.toISOString() || null
        };
    }
    sanitizeCursoPublico(snap) {
        const data = snap.data();
        const normalize = (val) => (val?.toDate ? val.toDate() : val);
        return {
            id: snap.id,
            titulo: normalize(data.titulo || data.title || data.nome || ''),
            descricao: normalize(data.descricao || data.descrição || data.description || ''),
            capa: normalize(data.capa || data.thumbnailUrl || data.imagem || ''),
            instrutor: normalize(data.instrutor || data.professor || 'Instrutor'),
            duracao: `${normalize(data.totalAulas || 0)}h`,
            avaliacao: normalize(data.avaliacaoMedia || data.avaliacao || 0),
            totalAvaliacoes: normalize(data.totalAvaliacoes || 0)
        };
    }
    getComentariosCollection(courseId, aulaId) {
        if (aulaId) {
            return this.firestore
                .collection('Feedbacks')
                .doc(courseId)
                .collection('AulaFeed')
                .doc(aulaId)
                .collection('Comentarios');
        }
        return this.firestore
            .collection('Feedbacks')
            .doc(courseId)
            .collection('CursoFeed').doc('Geral').collection('Comentarios');
    }
    getAvaliacoesCollection(courseId, aulaId) {
        const feedbackRoot = this.firestore.collection(this.FeedbacksCollection).doc(courseId);
        if (aulaId) {
            return feedbackRoot.collection(this.aulaFeedSubCollection).doc(aulaId).collection(this.avaliacaoSubColletction);
        }
        else {
            return feedbackRoot.collection(this.cursoFeedSubCollection).doc('Geral').collection(this.avaliacaoSubColletction);
        }
    }
    async atualizarMediaAvaliacoes(courseId, aulaId, novaNota) {
        let docRef;
        if (aulaId) {
            docRef = this.firestore
                .collection(this.cursosCollection)
                .doc(courseId)
                .collection(this.aulasSubCollection)
                .doc(aulaId);
        }
        else {
            docRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        }
        await this.firestore.runTransaction(async (transaction) => {
            const doc = await transaction.get(docRef);
            if (!doc.exists)
                return;
            const data = doc.data();
            const mediaAtual = data.mediaAvaliacoes || 0;
            const totalAvaliacoes = data.totalAvaliacoes || 0;
            const novoTotal = totalAvaliacoes + 1;
            const novaMedia = ((mediaAtual * totalAvaliacoes) + novaNota) / novoTotal;
            const mediaArredondada = Math.round(novaMedia * 10) / 10;
            transaction.update(docRef, {
                mediaAvaliacoes: mediaArredondada,
                totalAvaliacoes: novoTotal,
                updatedAt: new Date(),
            });
        });
    }
    async createCourses(ownerUid, data) {
        const { Materia, slung, ...courseData } = data;
        await this.firestore
            .collection(this.materiasCollection)
            .doc(Materia)
            .set({ nome: Materia, createdAt: new Date() }, { merge: true });
        const courseId = slung ? slung : this.firestore.collection('_').doc().id;
        const courseRef = this.firestore.collection(this.materiasCollection).doc(Materia).collection(this.cursosCollection).doc(courseId);
        if (slung) {
            const docSnap = await courseRef.get();
            if (docSnap.exists) {
                throw new common_1.NotAcceptableException(`Já tem um curso com o ID'${slung}' nesta matéria.`);
            }
        }
        const UserRecord = await this.firebaseAdminService.getUserByUid(ownerUid);
        const professor = UserRecord.displayName || UserRecord.email || 'Instrutor';
        const payload = {
            ...courseData,
            id: courseId,
            ownerUid,
            professor,
            Materia,
            published: data.published ?? true,
            totalAulas: data.totalAulas ?? 0,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        Object.keys(payload).forEach((key) => {
            if (payload[key] === undefined) {
                delete payload[key];
            }
        });
        await courseRef.set(payload);
        this.logger.log(`Curso criado${courseId} em ${Materia} por ${ownerUid}`);
        const snap = await courseRef.get();
        return this.sanitizeCurso(snap);
    }
    async getCoursesByuser(userUid) {
        const cursosSnap = await this.firestore
            .collectionGroup(this.cursosCollection)
            .where('deleted', '!=', true)
            .where('published', '==', true)
            .get();
        const minhasMatriculas = [];
        for (const courseDoc of cursosSnap.docs) {
            const courseId = courseDoc.id;
            const alunosSnap = await this.firestore
                .collection(this.matriculasCollection)
                .doc(courseId)
                .collection('alunos')
                .where('userUid', '==', userUid)
                .where('deleted', '!=', true)
                .limit(1)
                .get();
            if (!alunosSnap.empty) {
                const data = courseDoc.data();
                const materia = courseDoc.ref.parent.parent?.id || 'Geral';
                const matriculaDoc = alunosSnap.docs[0];
                minhasMatriculas.push({
                    courseId,
                    materia,
                    matriculaId: matriculaDoc.id,
                    titulo: data.titulo || data.nome,
                    progresso: matriculaDoc.data().progressoCurso ?? 0
                });
            }
        }
        const materias = {};
        minhasMatriculas.forEach(curso => {
            if (!materias[curso.materia])
                materias[curso.materia] = [];
            materias[curso.materia].push(curso);
        });
        return {
            materias: Object.entries(materias).map(([materia, cursos]) => ({
                materia,
                totalCursos: cursos.length,
                cursos
            }))
        };
    }
    gerarMinhaViewMateriasSync(matriculasDocs) {
        const materias = {};
        matriculasDocs.forEach(doc => {
            const data = doc.data();
            materias[data.materia || 'Geral'] = materias[data.materia || 'Geral'] || [];
            materias[data.materia || 'Geral'].push({
                courseId: data.courseId,
                matriculaId: data.id
            });
        });
        return Object.entries(materias).map(([materia, cursos]) => ({
            materia,
            totalCursos: cursos.length,
            cursos
        }));
    }
    async updateCourses(courseId, ownerUid, data, role) {
        const query = await this.firestore.collectionGroup(this.cursosCollection)
            .where('id', '==', courseId)
            .limit(1)
            .get();
        if (query.empty) {
            throw new common_1.NotAcceptableException('Curso não encontrado (Verifique se o índice foi criado no Firebase).');
        }
        const docRef = query.docs[0];
        const courseData = docRef.data();
        if (courseData.ownerUid !== ownerUid && role !== 'ADMIN') {
            throw new common_1.NotAcceptableException('Sem permissão para alterar este curso.');
        }
        await docRef.ref.update({
            ...data,
            updatedAt: new Date()
        });
        return { id: courseId, message: 'Curso atualizado com sucesso' };
    }
    async arquivaCourses(instrutorUid, courseId, role) {
        this.logger.log(`🕵️ DEBUG ARQUIVA: ID=${courseId} | User=${instrutorUid}`);
        const snapshot = await this.firestore.collectionGroup('Cursos')
            .where('id', '==', courseId.trim())
            .limit(1)
            .get();
        let cursosDocREf;
        let cursoData;
        if (snapshot.empty) {
            this.logger.error(`❌ ERRO: ID ${courseId} não encontrado.`);
            throw new common_1.NotAcceptableException('Curso não encontrado.');
        }
        const docAlvo = snapshot.docs[0];
        const dados = docAlvo.data();
        this.logger.log(`✅ ID achado! Owner: ${dados.ownerUid} | Deleted: ${dados.deleted}`);
        if (dados.deleted) {
            throw new common_1.NotAcceptableException('ERRO: Curso JÁ está arquivado!');
        }
        const donoDoCurso = dados.ownerUid || dados.instrutorUid;
        if (role !== 'ADMIN' && donoDoCurso !== instrutorUid) {
            throw new common_1.ForbiddenException('ERRO: Curso não pertence a este usuário!');
        }
        const rootArquivado = this.firestore.collection(this.arquivadosCollection).doc(courseId);
        const batch = this.firestore.batch();
        batch.set(rootArquivado, { ...dados, arquivadoEm: new Date(), status: 'Arquivado' }, { merge: true });
        const aulasSnap = await docAlvo.ref.collection(this.aulasSubCollection).get();
        for (const aula of aulasSnap.docs) {
            const aulaRefArq = rootArquivado.collection('Aulas').doc(aula.id);
            batch.set(aulaRefArq, aula.data(), { merge: true });
            const ativSnap = await aula.ref.collection(this.atividadeSubCollection).get();
            ativSnap.docs.forEach(at => {
                batch.set(aulaRefArq.collection(this.atividadeSubCollection).doc(at.id), at.data(), { merge: true });
            });
        }
        const provasSnap = await docAlvo.ref.collection(this.provasSubCollection).get();
        for (const prova of provasSnap.docs) {
            const provaRefArq = rootArquivado.collection('Provas').doc(prova.id);
            batch.set(provaRefArq, prova.data(), { merge: true });
            const questoesSnap = await prova.ref.collection(this.questaoProvasSubCollection).get();
            questoesSnap.docs.forEach(q => {
                batch.set(provaRefArq.collection(this.questaoProvasSubCollection).doc(q.id), q.data(), { merge: true });
            });
            const gabaritosSnap = await prova.ref.collection('Gabaritos').get();
            gabaritosSnap.docs.forEach(g => {
                batch.set(provaRefArq.collection('Gabaritos').doc(g.id), g.data(), { merge: true });
            });
        }
        await batch.commit();
        await docAlvo.ref.update({
            deleted: true,
            deletedAt: new Date(),
            published: false
        });
        return { sucesso: true, message: 'Curso arquivado com sucesso' };
    }
    async deletaCourses(courseId, ownerUid, role) {
        this.logger.log(`🗑️ DELETE DEFINITIVO: ${courseId} | User: ${ownerUid}`);
        const snapshot = await this.firestore.collectionGroup(this.cursosCollection)
            .where('id', '==', courseId.trim())
            .limit(1)
            .get();
        let docAlvo;
        if (!snapshot.empty) {
            docAlvo = snapshot.docs[0];
        }
        else {
            const docRef = this.firestore.collection('Cursos').doc(courseId);
            const doc = await docRef.get();
            if (doc.exists)
                docAlvo = doc;
        }
        if (!docAlvo) {
            throw new common_1.NotFoundException('Curso não encontrado.');
        }
        const data = docAlvo.data();
        if (role !== 'ADMIN' && data.ownerUid !== ownerUid) {
            throw new common_1.ForbiddenException('Você não tem permissão para deletar este curso.');
        }
        if (!data.deleted) {
            throw new common_1.NotAcceptableException('O curso precisa ser ARQUIVADO antes de ser excluído permanentemente.');
        }
        const arquivadoRef = this.firestore.collection(this.arquivadosCollection).doc(courseId);
        const batch = this.firestore.batch();
        batch.delete(docAlvo.ref);
        batch.delete(arquivadoRef);
        await batch.commit();
        return { sucesso: true, message: 'Curso excluído permanentemente.' };
    }
    async reativaCourse(courseId, ownerUid, role) {
        this.logger.log(`♻️ REATIVAR: ID=${courseId}`);
        const arquivadoRootRef = this.firestore.collection(this.arquivadosCollection).doc(courseId);
        const cursoSnap = await arquivadoRootRef.get();
        if (!cursoSnap.exists) {
            throw new common_1.NotAcceptableException('Curso não encontrado nos arquivados');
        }
        const dados = cursoSnap.data();
        if (role !== 'ADMIN' && dados.ownerUid !== ownerUid) {
            throw new common_1.NotAcceptableException('Este curso arquivado não pertence a você');
        }
        const materiaNome = dados.Materia || dados.materia;
        if (!materiaNome)
            throw new common_1.NotAcceptableException('Curso sem Matéria definida');
        const destinoRef = this.firestore
            .collection(this.materiasCollection)
            .doc(materiaNome)
            .collection(this.cursosCollection)
            .doc(courseId);
        const batch = this.firestore.batch();
        const dadosReativados = {
            ...dados,
            deleted: false,
            deletedAt: null,
            published: true,
            reactivatedAt: new Date()
        };
        batch.set(destinoRef, dadosReativados);
        const aulasSnap = await arquivadoRootRef.collection('Aulas').get();
        for (const aula of aulasSnap.docs) {
            const destinoAula = destinoRef.collection(this.aulasSubCollection).doc(aula.id);
            batch.set(destinoAula, aula.data());
            const ativSnap = await aula.ref.collection(this.atividadeSubCollection).get();
            ativSnap.forEach(at => {
                batch.set(destinoAula.collection(this.atividadeSubCollection).doc(at.id), at.data());
            });
        }
        const provasSnap = await arquivadoRootRef.collection('Provas').get();
        for (const prova of provasSnap.docs) {
            const destinoProva = destinoRef.collection(this.provasSubCollection).doc(prova.id);
            batch.set(destinoProva, prova.data());
            const qSnap = await prova.ref.collection(this.questaoProvasSubCollection).get();
            qSnap.forEach(q => {
                batch.set(destinoProva.collection(this.questaoProvasSubCollection).doc(q.id), q.data());
            });
            const gSnap = await prova.ref.collection('Gabaritos').get();
            gSnap.forEach(g => {
                batch.set(destinoProva.collection('Gabaritos').doc(g.id), g.data());
            });
        }
        await batch.commit();
        await this.deletaCursoArquivado(courseId, ownerUid, role);
        return { sucesso: true, message: 'Curso reativado com sucesso!' };
    }
    async deletaCursoArquivado(courseId, ownerUid, role) {
        this.logger.log(`🗑️ DELETE ARQUIVADO: ID=${courseId}`);
        const arquivadoRootRef = this.firestore.collection(this.arquivadosCollection).doc(courseId);
        let cursoSnap = await arquivadoRootRef.get();
        let cursoRef = arquivadoRootRef;
        if (!cursoSnap.exists) {
            const oldCursoRef = arquivadoRootRef.collection('Cursos').doc(courseId);
            const oldSnap = await oldCursoRef.get();
            if (oldSnap.exists) {
                cursoSnap = oldSnap;
                cursoRef = oldCursoRef;
            }
            else {
                throw new common_1.NotAcceptableException('Curso não encontrado nos arquivados (Delete)');
            }
        }
        const dados = cursoSnap.data();
        if (role !== 'ADMIN' && dados?.ownerUid !== ownerUid) {
            throw new common_1.NotAcceptableException('Sem permissão para deletar este arquivo');
        }
        const aulasSnap = await arquivadoRootRef.collection('Aulas').get();
        const batch = this.firestore.batch();
        for (const aula of aulasSnap.docs) {
            const ativSnap = await aula.ref.collection(this.atividadeSubCollection).get();
            ativSnap.docs.forEach(d => batch.delete(d.ref));
            batch.delete(aula.ref);
        }
        await batch.commit();
        const provasSnap = await arquivadoRootRef.collection('Provas').get();
        const batchProvas = this.firestore.batch();
        for (const prova of provasSnap.docs) {
            const qSnap = await prova.ref.collection(this.questaoProvasSubCollection).get();
            qSnap.docs.forEach(d => batchProvas.delete(d.ref));
            const gSnap = await prova.ref.collection('Gabaritos').get();
            gSnap.docs.forEach(d => batchProvas.delete(d.ref));
            batchProvas.delete(prova.ref);
        }
        await batchProvas.commit();
        if (cursoRef.path !== arquivadoRootRef.path) {
            await cursoRef.delete();
        }
        await arquivadoRootRef.delete();
        return { sucesso: true, message: 'Curso excluído permanentemente dos arquivos.' };
    }
    async adminForceDeleteArquivado(courseId, adminUid, role) {
        if (role !== 'ADMIN') {
            this.logger.warn(`Tentativa de delete não-admin por ${adminUid}`);
            throw new common_1.NotAcceptableException('Apenas Administradores podem deletar cursos arquivados definitivamente.');
        }
        this.logger.warn(`ADMIN DELETE: Curso ${courseId} sendo apagado por Admin ${adminUid}`);
        return this.deletaCursoArquivado(courseId, adminUid, role);
    }
    async getAllPublished() {
        const snapshot = await this.firestore
            .collectionGroup('Cursos')
            .where('published', '==', true)
            .where('deleted', '==', false)
            .get();
        return snapshot.docs.map(doc => this.sanitizeCursoPublico(doc));
    }
    async getAlunosDoCurso(instrutorUid, courseId) {
        let courseQuery = await this.firestore
            .collectionGroup(this.cursosCollection)
            .where('id', '==', courseId)
            .limit(1)
            .get();
        let courseDoc;
        if (!courseQuery.empty) {
            courseDoc = courseQuery.docs[0];
        }
        else {
            const arquivadoRef = this.firestore
                .collection(this.arquivadosCollection)
                .doc(courseId)
                .collection('Cursos')
                .doc(courseId);
            courseDoc = await arquivadoRef.get();
        }
        if (!courseDoc.exists) {
            throw new common_1.NotFoundException('Curso não encontrado');
        }
        const courseData = courseDoc.data();
        if (courseData.ownerUid !== instrutorUid && courseData.instrutorUid !== instrutorUid) {
            throw new common_1.ForbiddenException('Acesso negado. Você não é o instrutor deste curso.');
        }
        const snap = await this.firestore
            .collection(this.matriculasCollection)
            .doc(courseId)
            .collection('alunos')
            .orderBy('userName')
            .get();
        const alunos = snap.docs.map((doc) => {
            const data = doc.data();
            let statusAluno = 'Ativo';
            if (data.deleted) {
                statusAluno = data.deletedBy === 'ADMIN' ? 'Banido' : 'Cancelado';
            }
            else if (data.status) {
                statusAluno = data.status;
            }
            let matriculadoEm = null;
            if (data.createdAt) {
                if (typeof data.createdAt.toDate === 'function') {
                    matriculadoEm = data.createdAt.toDate().toISOString();
                }
                else if (data.createdAt instanceof Date) {
                    matriculadoEm = data.createdAt.toISOString();
                }
            }
            return {
                id: doc.id,
                userUid: data.userUid,
                nome: data.userName || 'Aluno sem nome',
                email: data.userEmail || 'Email oculto',
                progresso: Math.round(data.progressoCurso ?? 0),
                notaFinal: typeof data.notaFinalCurso === 'number' ? data.notaFinalCurso.toFixed(1) : '-',
                aulasConcluidas: data.aulasConcluidas ?? 0,
                status: statusAluno,
                matriculadoEm: matriculadoEm,
                isDeleted: !!data.deleted,
                deletedBy: data.deletedBy || null
            };
        });
        return alunos;
    }
    async arquivaAlunoDoCurso(instrutorUId, courseId, alunoId) {
        const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUId) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const ref = this.firestore.collection(this.matriculasCollection);
        const snap = await ref.where('courseId', '==', courseId).where('userUid', '==', alunoId).where('deleted', '!=', true)
            .get();
        let docs = snap.docs;
        if (docs.length === 0) {
            throw new common_1.NotAcceptableException('Aluno não encontrado neste curso');
        }
        const batch = this.firestore.batch();
        docs.forEach((doc) => batch.update(doc.ref, {
            deleted: true,
            deletedAt: new Date(),
        }));
        await batch.commit();
        return { sucesso: true };
    }
    async deletaAlunoDoCurso(instrutorUid, courseId, alunoId) {
        const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const ref = this.firestore.collection(this.matriculasCollection);
        const snap = await ref.where('courseId', '==', courseId).where('userUid', '==', alunoId).get();
        const docs = snap.docs;
        if (docs.length === 0) {
            throw new common_1.NotAcceptableException('Aluno não encontrado para neste curso');
        }
        const batch = this.firestore.batch();
        docs.forEach((doc) => batch.delete(doc.ref));
        await batch.commit();
        return { sucesso: true };
    }
    async reativaAlunoDoCurso(instrutorUid, courseId, alunoId) {
        const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const ref = this.firestore.collection(this.matriculasCollection);
        const snap = await ref.where('courseId', '==', courseId).where('userUid', '==', alunoId).where('deleted', '==', true).get();
        const docs = snap.docs;
        if (docs.length === 0) {
            throw new common_1.NotAcceptableException('Nenhuma matricula arquivada para este aluno neste curso');
        }
        ;
        const batch = this.firestore.batch();
        docs.forEach((doc) => batch.update(doc.ref, {
            deleted: false,
            deletedAt: null,
            reactivatedAt: new Date(),
        }));
        await batch.commit();
        return { sucesso: true };
    }
    async forceChangeOwner(courseId, novoInstrutorUid) {
        const cursosSnap = await this.firestore.collectionGroup('Cursos').get();
        const cursoDoc = cursosSnap.docs.find(d => d.id === courseId);
        if (!cursoDoc) {
            throw new common_1.NotAcceptableException('Curso não encontrado');
        }
        const payload = {
            ownerUid: novoInstrutorUid,
            updatedAt: new Date(),
        };
        await cursoDoc.ref.update(payload);
        const cursoData = cursoDoc.data();
        const toDate = (val) => val && val.toDate ? val.toDate().toISOString() : val;
        return {
            success: true,
            message: 'Instrutor alterado com sucesso',
            curso: {
                id: cursoDoc.id,
                titulo: cursoData.titulo || cursoData.title,
                descricao: cursoData.descricao,
                professor: cursoData.professor,
                novoOwnerUid: novoInstrutorUid,
                status: cursoData.status,
                published: cursoData.published,
                totalAulas: cursoData.totalAulas,
                createdAt: toDate(cursoData.createdAt),
                updatedAt: new Date().toISOString(),
            }
        };
    }
    async matricularAluno(userUid, courseId) {
        const snap = await this.firestore
            .collection(this.matriculasCollection)
            .doc(courseId)
            .collection('alunos')
            .where('userUid', '==', userUid)
            .limit(1)
            .get();
        if (!snap.empty) {
            const existingData = snap.docs[0].data();
            if (existingData.deleted) {
                throw new common_1.ConflictException('Já teve matrícula neste curso. Contate suporte.');
            }
            return { sucesso: false, message: 'Aluno já matriculado!' };
        }
        const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
            .where('id', '==', courseId).limit(1).get();
        if (courseQuery.empty) {
            throw new common_1.NotFoundException('Curso não encontrado.');
        }
        const courseDoc = courseQuery.docs[0];
        const courseData = courseDoc.data();
        const materia = courseDoc.ref.parent.parent?.id || 'Geral';
        const tituloCurso = courseData.titulo || courseData.nome || 'Curso sem título';
        const aluno = await this.firebaseAdminService.getUserByUid(userUid);
        const aulasSnap = await courseDoc.ref.collection('Aulas').count().get();
        const totalAulasReais = aulasSnap.data().count;
        const matriculaId = Math.floor(10000 + Math.random() * 90000).toString();
        const payload = {
            id: matriculaId,
            userUid,
            userName: aluno.displayName || aluno.email,
            userEmail: aluno.email,
            photoUrl: aluno.photoURL,
            materia,
            totalAulas: totalAulasReais,
            aulasConcluidas: 0,
            progressoCurso: 0,
            status: 'ATIVO',
            deleted: false,
            createdAt: new Date()
        };
        await this.firestore
            .collection(this.matriculasCollection)
            .doc(courseId)
            .collection('alunos')
            .doc(matriculaId)
            .set(payload);
        try {
            await courseDoc.ref.update({
                totalAlunos: admin.firestore.FieldValue.increment(1)
            });
        }
        catch (error) {
            this.logger.warn(`Não foi possível incrementar totalAlunos no curso ${courseId}: ${error.message}`);
        }
        return {
            sucesso: true,
            message: "Matrícula realizada com sucesso!",
            matricula: {
                id: matriculaId,
                status: "ATIVO",
                progresso: 0,
                aulasConcluidas: 0,
                data: payload.createdAt.toISOString()
            },
            curso: {
                id: courseId,
                titulo: tituloCurso,
                materia: materia,
                totalAulas: totalAulasReais,
                capa: courseData.capa || courseData.thumbnailUrl || ''
            }
        };
    }
    async gerarMinhaViewMaterias(userUid) {
        const snap = await this.firestore
            .collectionGroup('alunos')
            .where('userUid', '==', userUid)
            .where('deleted', '!=', true)
            .get();
        const materias = {};
        snap.docs.forEach(doc => {
            const d = doc.data();
            const mat = d.materia || 'Geral';
            const courseId = doc.ref.parent.parent.id;
            if (!materias[mat])
                materias[mat] = [];
            materias[mat].push({ courseId, matriculaId: doc.id });
        });
        return Object.entries(materias).map(([materia, cursos]) => ({
            materia,
            totalCursos: cursos.length,
            cursos
        }));
    }
    async getCourseAulasForUser(userUid, courseId) {
        const matriculaSnap = await this.firestore
            .collection(this.matriculasCollection)
            .doc(courseId)
            .collection('alunos')
            .where('userUid', '==', userUid)
            .where('deleted', '!=', true)
            .limit(1)
            .get();
        if (matriculaSnap.empty) {
            throw new common_1.NotAcceptableException('Você não está matriculado neste curso');
        }
        const matriculaData = matriculaSnap.docs[0].data();
        const idsConcluidos = matriculaData.aulasConcluidasIds || [];
        const courseQuery = await this.firestore
            .collectionGroup('Cursos')
            .where('id', '==', courseId)
            .limit(1)
            .get();
        if (courseQuery.empty) {
            throw new common_1.NotFoundException('Curso não encontrado');
        }
        const courseDoc = courseQuery.docs[0];
        const courseData = courseDoc.data();
        const aulasSnap = await courseDoc.ref
            .collection(this.aulasSubCollection)
            .orderBy('ordem')
            .get();
        const aulas = aulasSnap.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                titulo: data.titulo || data.title || `Aula ${data.ordem}`,
                descricao: data.descricao || data.description || '',
                ordem: data.ordem || 0,
                tipo: data.tipo || 'VIDEO',
                conteudo: data.pdfUrl || data.videoUrl || data.linkConteudo || '',
                duracao: data.duracao || '5min',
                concluida: idsConcluidos.includes(doc.id)
            };
        });
        return {
            curso: {
                id: courseId,
                titulo: courseData.title || courseData.nome || courseData.titulo,
                capa: courseData.capa || courseData.thumbnailUrl || '',
                progresso: matriculaData.progressoCurso ?? 0,
                totalAulas: matriculaData.totalAulas ?? aulas.length,
                aulasConcluidas: matriculaData.aulasConcluidas ?? idsConcluidos.length,
                notaFinal: matriculaData.notaFinalCurso ?? null
            },
            aulas: aulas
        };
    }
    async createAulas(instrutorUid, userRole, courseId, data) {
        const query = await this.firestore.collectionGroup(this.cursosCollection)
            .where('id', '==', courseId)
            .limit(1)
            .get();
        if (query.empty) {
            throw new common_1.NotAcceptableException('Curso não encontrado.');
        }
        const courseDoc = query.docs[0];
        const courseData = courseDoc.data();
        if (courseData.ownerUid !== instrutorUid && userRole !== 'ADMIN') {
            throw new common_1.NotAcceptableException('Sem permissão neste curso.');
        }
        const courseRef = courseDoc.ref;
        const totalAulas = courseData.totalAulas ?? 0;
        const countSnap = await courseRef.collection(this.aulasSubCollection).count().get();
        const aulasCriadas = countSnap.data().count;
        if (totalAulas > 0 && aulasCriadas >= totalAulas) {
            throw new common_1.NotAcceptableException('Número máximo de aulas atingido');
        }
        let aulaId;
        if (data.slung) {
            aulaId = data.slung;
        }
        else {
            aulaId = this.firestore.collection('_').doc().id;
        }
        const aulaRef = courseRef.collection(this.aulasSubCollection).doc(aulaId);
        if (data.slung) {
            const check = await aulaRef.get();
            if (check.exists) {
                throw new common_1.ConflictException(`Já existe uma aula com o ID '${data.slung}' .`);
            }
        }
        const payload = {
            ...data,
            id: aulaId,
            createdAt: new Date()
        };
        delete payload.slung;
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        await aulaRef.set(payload);
        return { id: aulaId, ...payload };
    }
    async updateAula(courseId, aulaId, data, ownerUid, role) {
        const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
            .where('id', '==', courseId)
            .limit(1)
            .get();
        if (courseQuery.empty) {
            throw new common_1.NotFoundException('Curso não encontrado.');
        }
        const courseDoc = courseQuery.docs[0];
        const courseData = courseDoc.data();
        if (courseData.ownerUid !== ownerUid && role !== 'ADMIN') {
            throw new common_1.NotAcceptableException('Sem permissão.');
        }
        const aulaRef = courseDoc.ref.collection(this.aulasSubCollection).doc(aulaId);
        const aulaSnap = await aulaRef.get();
        if (!aulaSnap.exists) {
            throw new common_1.NotFoundException('Aula não encontrada.');
        }
        await aulaRef.update({
            ...data,
            updatedAt: new Date()
        });
        return { id: aulaId, message: 'Aula atualizada' };
    }
    async concluirAula(userUid, courseId, aulaId) {
        if (!aulaId || typeof aulaId !== 'string') {
            throw new common_1.NotAcceptableException('Aula inválida');
        }
        const result = await this.firestore.runTransaction(async (transaction) => {
            const alunosRef = this.firestore
                .collection(this.matriculasCollection)
                .doc(courseId)
                .collection('alunos')
                .where('userUid', '==', userUid)
                .limit(1);
            const snap = await transaction.get(alunosRef);
            if (snap.empty) {
                throw new common_1.NotAcceptableException('Você não está matriculado neste curso');
            }
            const docRef = snap.docs[0].ref;
            const data = snap.docs[0].data();
            const aulasConcluidasIds = Array.isArray(data.aulasConcluidasIds)
                ? data.aulasConcluidasIds
                : [];
            if (aulasConcluidasIds.includes(aulaId)) {
                return {
                    sucesso: true,
                    message: 'Aula já estava concluída',
                    progresso: {
                        anterior: data.progressoCurso ?? 0,
                        novo: data.progressoCurso ?? 0,
                        totalAulas: data.totalAulas ?? 0,
                        concluidas: aulasConcluidasIds.length
                    },
                    aula: {
                        id: aulaId,
                        status: 'PREVIAMENTE_CONCLUIDA'
                    }
                };
            }
            const totalAulas = data.totalAulas || 1;
            const novasConcluidasIds = [...aulasConcluidasIds, aulaId];
            const aulasConcluidas = novasConcluidasIds.length;
            const progressoAnterior = data.progressoCurso ?? 0;
            const progressoCurso = Math.min(100, Math.round((aulasConcluidas / totalAulas) * 100));
            const dataConclusao = new Date();
            transaction.update(docRef, {
                aulasConcluidasIds: novasConcluidasIds,
                aulasConcluidas,
                progressoCurso,
                updatedAt: dataConclusao
            });
            const progressoRef = docRef.collection('ProgressoAulas').doc(aulaId);
            transaction.set(progressoRef, {
                concluido: true,
                concluidoEm: dataConclusao,
                aulaId
            });
            return {
                sucesso: true,
                message: 'Aula concluída com sucesso!',
                progresso: {
                    anterior: progressoAnterior,
                    novo: progressoCurso,
                    totalAulas,
                    concluidas: aulasConcluidas
                },
                aula: {
                    id: aulaId,
                    concluidaEm: dataConclusao.toISOString(),
                    status: 'CONCLUIDA_AGORA'
                }
            };
        });
        this.enviarNotificacaoConclusao(userUid, courseId, aulaId).catch(e => this.logger.warn(`Falha notificação conclusão: ${e.message}`));
        return result;
    }
    async enviarNotificacaoConclusao(uid, courseId, aulaId) {
        const tokenSnap = await this.firestore.collection('UserNotificationTokens').doc(uid).get();
        const token = tokenSnap.data()?.token;
        if (token) {
            await this.notificaçãoService.sendToToken(token, {
                title: 'Aula Concluída 🎓',
                body: 'Seu progresso foi atualizado!',
                data: { courseId, aulaId }
            });
        }
    }
    async deletaAula(instrutorUId, role, courseId, aulaId) {
        const cursoDe = await this.firestore.collectionGroup(this.cursosCollection).where('id', "==", courseId).limit(1).get();
        if (cursoDe.empty) {
            throw new common_1.NotAcceptableException('Curso não encontrado.');
        }
        const cursoDoc = cursoDe.docs[0];
        const cursoData = cursoDoc.data();
        if (cursoData.ownerUid !== instrutorUId && role !== 'ADMIN') {
            throw new common_1.NotAcceptableException('Sem permissão para deleta esse curso.');
        }
        const aulaRef = cursoDoc.ref.collection(this.aulasSubCollection).doc(aulaId);
        const aulaSnap = await aulaRef.get();
        if (!aulaSnap.exists) {
            throw new common_1.NotAcceptableException('Aula não encontrada');
        }
        await aulaRef.delete();
        return { sucesso: true, mensagem: 'Aula deletada' };
    }
    async createAtividade(instrutorUId, courseId, aulaId, data) {
        const atiIn = await this.firestore.collectionGroup('Cursos').where('id', '==', courseId.trim()).limit(1).get();
        if (atiIn.empty)
            throw new common_1.NotAcceptableException('Curso não encontrado');
        const atiDoc = atiIn.docs[0];
        if (atiDoc.data().ownerUid !== instrutorUId)
            throw new common_1.NotAcceptableException('Permissão negada');
        const aulaRef = atiDoc.ref.collection(this.aulasSubCollection).doc(aulaId);
        const aulaSnap = await aulaRef.get();
        if (!aulaSnap.exists)
            throw new common_1.NotAcceptableException('Aula não encotrada');
        let atividadeId;
        if (data.slung) {
            atividadeId = data.slung;
        }
        else {
            atividadeId = this.firestore.collection('_').doc().id;
        }
        const atividadeRef = aulaRef.collection(this.atividadeSubCollection).doc(atividadeId);
        if (data.slung) {
            const check = await atividadeRef.get();
            if (check.exists) {
                throw new common_1.ConflictException(`Já existe uma atividade com o ID '${data.slung}' nesta aula.`);
            }
        }
        const payload = {
            ...data,
            id: atividadeId,
            createdAt: new Date()
        };
        delete payload.slung;
        Object.keys(payload).forEach(k => payload[k] === undefined && delete payload[k]);
        await atividadeRef.set(payload);
        return payload;
    }
    async updateAtividade(instrutorUid, courseId, aulaId, atividadeId, data) {
        const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
            .where('id', '==', courseId)
            .limit(1)
            .get();
        if (courseQuery.empty) {
            throw new common_1.NotFoundException('Curso não encontrado');
        }
        const courseDoc = courseQuery.docs[0];
        const courseData = courseDoc.data();
        if (courseData.ownerUid !== instrutorUid) {
            throw new common_1.ForbiddenException('Você não tem permissão para alterar atividades deste curso');
        }
        const aulaRef = courseDoc.ref.collection(this.aulasSubCollection).doc(aulaId);
        const aulaDoc = await aulaRef.get();
        if (!aulaDoc.exists) {
            throw new common_1.NotFoundException('Aula não encontrada');
        }
        const atividadeRef = aulaRef.collection(this.atividadeSubCollection).doc(atividadeId);
        const atividadeDoc = await atividadeRef.get();
        if (!atividadeDoc.exists) {
            throw new common_1.NotFoundException('Atividade não encontrada');
        }
        const payload = {
            ...data,
            updatedAt: new Date()
        };
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        await atividadeRef.update(payload);
        const updated = await atividadeRef.get();
        return { id: updated.id, ...updated.data() };
    }
    async deleteAtividade(instrutorUid, courseId, aulaId, atividadeId) {
        const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
            .where('id', '==', courseId)
            .limit(1)
            .get();
        if (courseQuery.empty) {
            throw new common_1.NotFoundException('Curso não encontrado');
        }
        const courseDoc = courseQuery.docs[0];
        if (courseDoc.data().ownerUid !== instrutorUid) {
            throw new common_1.ForbiddenException('Você não tem permissão para alterar este curso');
        }
        const aulaRef = courseDoc.ref.collection(this.aulasSubCollection).doc(aulaId);
        const aulaDoc = await aulaRef.get();
        if (!aulaDoc.exists) {
            throw new common_1.NotFoundException('Aula não encontrada');
        }
        const atividadeRef = aulaRef.collection(this.atividadeSubCollection).doc(atividadeId);
        const snap = await atividadeRef.get();
        if (!snap.exists) {
            throw new common_1.NotFoundException('Atividade não encontrada');
        }
        await atividadeRef.delete();
        return { sucesso: true, message: 'Atividade deletada permanentemente' };
    }
    async getAtividadesDaAula(userUid, role, courseId, aulaId) {
        let matriculaDocRef = null;
        if (role !== 'ADMIN' && role !== 'Instrutor') {
            const matriculaSnap = await this.firestore
                .collection(this.matriculasCollection)
                .doc(courseId)
                .collection('alunos')
                .where('userUid', '==', userUid)
                .where('deleted', '!=', true)
                .limit(1)
                .get();
            if (matriculaSnap.empty)
                throw new common_1.NotAcceptableException('Você não está matriculado neste curso');
            matriculaDocRef = matriculaSnap.docs[0].ref;
        }
        const cursoSnap = await this.firestore.collectionGroup('Cursos')
            .where('id', '==', courseId.trim())
            .limit(1)
            .get();
        if (cursoSnap.empty)
            throw new common_1.NotFoundException('Curso não encontrado');
        const cursoDoc = cursoSnap.docs[0];
        const aulaDocRef = cursoDoc.ref.collection(this.aulasSubCollection).doc(aulaId);
        const aulaDoc = await aulaDocRef.get();
        if (!aulaDoc.exists)
            throw new common_1.NotFoundException('Aula não encontrada');
        const aulaData = aulaDoc.data();
        const atividadeSnap = await aulaDocRef
            .collection(this.atividadeSubCollection)
            .orderBy('ordem')
            .get();
        const respostasMap = new Map();
        if (matriculaDocRef) {
            const respostasSnap = await matriculaDocRef
                .collection('RespostasAtividades')
                .where('aulaId', '==', aulaId)
                .get();
            respostasSnap.forEach(doc => respostasMap.set(doc.data().atividadeId, doc.data()));
        }
        const isOwnerOrAdmin = (userUid === cursoDoc.data().ownerUid) || (role === 'ADMIN');
        const atividades = atividadeSnap.docs.map(doc => {
            const data = doc.data();
            const respostaAluno = respostasMap.get(doc.id);
            const respondida = !!respostaAluno;
            if (!isOwnerOrAdmin && !respondida) {
                delete data.respostaCorreta;
            }
            return {
                id: doc.id,
                titulo: data.titulo,
                descricao: data.descricao || data.descrição || '',
                tipo: data.tipo,
                ordem: data.ordem,
                pontuacaoMaxima: data.pontuacaoMaxima || 0,
                opcoes: data.opcoes,
                status: respondida ? 'CONCLUIDA' : 'PENDENTE',
                notaSua: respostaAluno?.notaObtida ?? null,
                tentativas: respostaAluno?.tentativas ?? 0
            };
        });
        return {
            aula: {
                id: aulaId,
                titulo: aulaData.titulo || `Aula ${aulaData.ordem}`,
                descricao: aulaData.descricao || aulaData.descrição || '',
                conteudo: aulaData.pdfUrl || aulaData.videoUrl || aulaData.linkConteudo || '',
                ordem: aulaData.ordem,
                tipo: aulaData.tipo
            },
            atividades
        };
    }
    async responderAtividade(userUid, courseId, aulaId, atividadeId, data) {
        const matriculaSnap = await this.firestore
            .collection(this.matriculasCollection)
            .doc(courseId)
            .collection('alunos')
            .where('userUid', '==', userUid)
            .where('deleted', '!=', true)
            .limit(1)
            .get();
        if (matriculaSnap.empty) {
            throw new common_1.NotAcceptableException('Você não está matriculado neste curso');
        }
        const matriculaRef = matriculaSnap.docs[0].ref;
        const matriculaData = matriculaSnap.docs[0].data();
        const respostaAnteriorSnap = await matriculaRef
            .collection('RespostasAtividades')
            .where('atividadeId', '==', atividadeId)
            .limit(1)
            .get();
        if (!respostaAnteriorSnap.empty) {
            throw new common_1.ConflictException('Você já realizou esta atividade.');
        }
        const courseQuery = await this.firestore
            .collectionGroup('Cursos')
            .where('id', '==', courseId)
            .limit(1)
            .get();
        if (courseQuery.empty) {
            throw new common_1.NotFoundException('Curso não encontrado');
        }
        const courseDoc = courseQuery.docs[0];
        const atividadeRef = courseDoc.ref
            .collection(this.aulasSubCollection)
            .doc(aulaId)
            .collection(this.atividadeSubCollection)
            .doc(atividadeId);
        const atividadeDoc = await atividadeRef.get();
        if (!atividadeDoc.exists) {
            throw new common_1.NotFoundException('Atividade não encontrada');
        }
        const atividade = atividadeDoc.data();
        const tipo = atividade.tipo;
        const pontuacaoMaxima = atividade.pontuacaoMaxima ?? 0;
        const pesoNaNota = atividade.pesoNaNota ?? 1;
        let correta = null;
        let notaObtida = 0;
        if (tipo === 'Quiz') {
            if (atividade.respostaCorreta !== undefined) {
                correta = data.respostaAluno === atividade.respostaCorreta;
                notaObtida = correta ? pontuacaoMaxima : 0;
            }
        }
        else {
            correta = null;
            notaObtida = 0;
        }
        const payload = {
            userUid,
            matriculaId: matriculaSnap.docs[0].id,
            courseId,
            aulaId,
            atividadeId,
            respostaAluno: data.respostaAluno,
            correta,
            notaObtida,
            pesoNaNota,
            tempoGastoSegundos: data.tempoGastoSegundos ?? null,
            respondidaEm: new Date(),
        };
        Object.keys(payload).forEach(k => payload[k] === undefined && delete payload[k]);
        const respRef = await matriculaRef
            .collection('RespostasAtividades')
            .add(payload);
        const notaAtividadesAtual = matriculaData.notaAtividades ?? 0;
        const novaNotaAtividades = notaAtividadesAtual + (notaObtida * pesoNaNota);
        const notaProvas = matriculaData.notaProvas ?? 0;
        const notaFinalCurso = Math.round((novaNotaAtividades * 0.4 + notaProvas * 0.6) * 100) / 100;
        await matriculaRef.update({
            notaAtividades: novaNotaAtividades,
            notaFinalCurso,
        });
        try {
            const tokenSnap = await this.firestore.collection('UserNotificationTokens').doc(userUid).get();
            const token = tokenSnap.data()?.token;
            if (token) {
                await this.notificaçãoService.sendToToken(token, {
                    title: 'Atividade Entregue',
                    body: `Sua resposta foi registrada. ${correta !== null ? (correta ? 'Você acertou!' : 'Resposta incorreta.') : 'Aguardando correção.'}`,
                    data: { courseId, aulaId, atividadeId },
                });
            }
        }
        catch (e) {
            this.logger.warn('Falha ao enviar notificação', e);
        }
        const gabaritoRevelado = (tipo === 'Quiz' && !correta) ? atividade.respostaCorreta : null;
        return {
            sucesso: true,
            message: correta === true ? 'Parabéns! Resposta correta.' : 'Resposta registrada.',
            resultado: {
                id: respRef.id,
                atividadeId: atividadeId,
                status: correta === null ? 'EM_ANALISE' : (correta ? 'CORRETA' : 'INCORRETA'),
                notaObtida: notaObtida,
                acertou: correta,
                gabarito: gabaritoRevelado,
                respondidaEm: payload.respondidaEm.toISOString()
            },
            progresso: {
                notaAtividades: novaNotaAtividades,
                notaFinalCurso: notaFinalCurso
            }
        };
    }
    async createProva(instrutorUid, courseId, data) {
        const provaIn = await this.firestore.collectionGroup('Cursos').where('id', '==', courseId.trim()).limit(1).get();
        if (provaIn.empty) {
            throw new common_1.NotAcceptableException('Curso não encontrado');
        }
        const provaDoc = provaIn.docs[0];
        const provaData = provaDoc.data();
        if (provaData.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Permissão negada.Apenas o instrutor dono do curso pode cria provas.');
        }
        let provaId;
        if (data.slung) {
            provaId = data.slung;
        }
        else {
            provaId = this.firestore.collection('_').doc().id;
        }
        const provaRef = provaDoc.ref.collection(this.provasSubCollection).doc(provaId);
        if (data.slung) {
            const check = await provaRef.get();
            if (check.exists) {
                throw new common_1.ConflictException(` Já existe uma prova com ID '${data.slung} .'`);
            }
        }
        const payload = {
            ...data,
            id: provaId,
            courseId: courseId,
            createdAt: new Date(),
            updatedAt: new Date(),
            deleted: false,
            questoesCount: 0
        };
        delete payload.slung;
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        await provaRef.set(payload);
        return {
            id: provaId,
            ...payload,
            messagem: 'Prova criada com sucesso'
        };
    }
    async CreateQuestaoProva(instrutorUid, courseId, provaId, data) {
        const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
            .where('id', '==', courseId)
            .limit(1)
            .get();
        if (courseQuery.empty) {
            throw new common_1.NotFoundException('Curso não encontrado');
        }
        const courseDoc = courseQuery.docs[0];
        if (courseDoc.data().ownerUid !== instrutorUid) {
            throw new common_1.ForbiddenException('Você não tem permissão para alterar este curso');
        }
        const provaRef = courseDoc.ref.collection(this.provasSubCollection).doc(provaId);
        const provaDoc = await provaRef.get();
        if (!provaDoc.exists) {
            throw new common_1.NotFoundException('Prova não encontrada');
        }
        const questoesRef = provaRef.collection(this.questaoProvasSubCollection);
        const questaoPayload = {
            enunciado: data.enunciado,
            tipo: data.tipo,
            opcoes: data.opcoes ?? [],
            createdAt: new Date(),
        };
        Object.keys(questaoPayload).forEach((k) => questaoPayload[k] === undefined && delete questaoPayload[k]);
        const questaoDocRef = await questoesRef.add(questaoPayload);
        const gabaritosRef = provaRef.collection('Gabaritos');
        const gabaritoPayload = {
            questaoId: questaoDocRef.id,
            respostaCorreta: data.respostaCorreta,
            pontuacaoMaxima: data.pontuacaoMaxima,
            pesoNaNota: data.pesoNaNota ?? 1,
            createdAt: new Date(),
        };
        Object.keys(gabaritoPayload).forEach((k) => gabaritoPayload[k] === undefined && delete gabaritoPayload[k]);
        await gabaritosRef.doc(questaoDocRef.id).set(gabaritoPayload);
        const snap = await questaoDocRef.get();
        return { id: questaoDocRef.id, ...snap.data() };
    }
    async getProvaParaAluno(userUid, courseId, provaId) {
        const matriculaSnap = await this.firestore.collection(this.matriculasCollection)
            .doc(courseId).collection('alunos')
            .where('userUid', '==', userUid).where('deleted', '!=', true).limit(1).get();
        if (matriculaSnap.empty)
            throw new common_1.NotAcceptableException('Não matriculado');
        const respostaSnap = await matriculaSnap.docs[0].ref
            .collection('RespostasProvas')
            .where('provaId', '==', provaId).limit(1).get();
        const respostaAnterior = !respostaSnap.empty ? respostaSnap.docs[0].data() : null;
        const jaFez = !!respostaAnterior;
        const cursoSnap = await this.firestore.collectionGroup('Cursos').where('id', '==', courseId).limit(1).get();
        const provaRef = cursoSnap.docs[0].ref.collection(this.provasSubCollection).doc(provaId);
        const provaDoc = await provaRef.get();
        if (!provaDoc.exists)
            throw new common_1.NotFoundException('Prova não encontrada');
        const provaData = provaDoc.data();
        const questoesSnap = await provaRef.collection(this.questaoProvasSubCollection).get();
        let gabaritosMap = new Map();
        if (jaFez) {
            const gabSnap = await provaRef.collection('Gabaritos').get();
            gabSnap.forEach(g => gabaritosMap.set(g.data().questaoId, g.data().respostaCorreta));
        }
        const questoes = questoesSnap.docs.map(doc => {
            const q = doc.data();
            const questaoId = doc.id;
            const questaoFormatada = {
                id: questaoId,
                enunciado: q.enunciado,
                tipo: q.tipo,
                opcoes: q.opcoes,
                pontuacao: q.pontuacaoMaxima || 1
            };
            if (jaFez) {
                const respAluno = respostaAnterior.respostas?.find((r) => r.questaoId === questaoId);
                questaoFormatada.suaResposta = respAluno?.resposta || null;
                questaoFormatada.respostaCorreta = gabaritosMap.get(questaoId);
                questaoFormatada.acertou = questaoFormatada.suaResposta === questaoFormatada.respostaCorreta;
            }
            return questaoFormatada;
        });
        return {
            prova: {
                id: provaId,
                titulo: provaData.titulo,
                descricao: provaData.descricao,
                status: jaFez ? 'CONCLUIDA' : 'PENDENTE',
                nota: respostaAnterior?.notaFinal || null,
                duracaoMinutos: provaData.duracaoMinutos || 60
            },
            questoes
        };
    }
    async responderProva(userUid, courseId, provaId, data) {
        this.logger.debug(`🚀 INICIANDO responderProva | User: ${userUid} | Curso: ${courseId} | Prova: ${provaId}`);
        const matriculasSnap = await this.firestore
            .collection(this.matriculasCollection)
            .doc(courseId)
            .collection('alunos')
            .where('userUid', '==', userUid)
            .where('deleted', '!=', true)
            .limit(1)
            .get();
        if (matriculasSnap.empty) {
            this.logger.warn(`🚫 Nenhuma matrícula ativa encontrada para User: ${userUid} no Curso: ${courseId}`);
            throw new common_1.NotAcceptableException('Você não está matriculado neste curso');
        }
        const matriculaDoc = matriculasSnap.docs[0];
        const matriculaRef = matriculaDoc.ref;
        const matriculaId = matriculaDoc.id;
        const matriculaData = matriculaDoc.data();
        const cursoSnap = await this.firestore.collectionGroup('Cursos')
            .where('id', '==', courseId.trim())
            .limit(1)
            .get();
        if (cursoSnap.empty) {
            this.logger.error(`❌ Curso não encontrado via collectionGroup. ID buscado: "${courseId}"`);
            throw new common_1.NotFoundException('Curso não encontrado');
        }
        const cursoDoc = cursoSnap.docs[0];
        const cursoDocRef = cursoDoc.ref;
        const cleanProvaId = provaId.trim();
        const provaRef = cursoDocRef.collection(this.provasSubCollection).doc(cleanProvaId);
        const provaDoc = await provaRef.get();
        if (!provaDoc.exists) {
            this.logger.error(`❌ Prova não encontrada! Caminho: ${provaRef.path}`);
            throw new common_1.NotAcceptableException('Prova não encontrada');
        }
        const questoesSnap = await provaRef.collection(this.questaoProvasSubCollection).orderBy('enunciado').get();
        const questoes = questoesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        if (questoes.length !== data.respostas.length) {
            throw new common_1.NotAcceptableException(`Número de respostas inválido. Esperado: ${questoes.length}, Recebido: ${data.respostas.length}`);
        }
        const gabaritosSnap = await provaRef.collection('Gabaritos').get();
        const gabaritosMap = new Map();
        gabaritosSnap.docs.forEach(doc => gabaritosMap.set(doc.id, doc.data()));
        let notaObtida = 0;
        const detalhes = [];
        questoes.forEach((q, index) => {
            const respostaAluno = data.respostas[index];
            const gabarito = gabaritosMap.get(q.id);
            const pontuacaoMaxima = gabarito?.pontuacaoMaxima ?? 0;
            const pesoNaNota = gabarito?.pesoNaNota ?? 1;
            let correta = null;
            let notaQuestao = 0;
            if (gabarito && (q.tipo === 'multipla_escolha' || q.tipo === 'verdadeiro_falso')) {
                if (gabarito.respostaCorreta !== undefined) {
                    correta = respostaAluno === gabarito.respostaCorreta;
                    notaQuestao = correta ? pontuacaoMaxima * pesoNaNota : 0;
                }
            }
            notaObtida += notaQuestao;
            detalhes.push({
                questaoId: q.id,
                respostaAluno,
                respostaCorreta: gabarito?.respostaCorreta ?? null,
                correta,
                pontuacaoMaxima,
                pesoNaNota,
                notaQuestao,
            });
        });
        const dadosProva = provaDoc.data();
        const pontuacaoMaximaProva = dadosProva?.pontuacaoMaxima ?? notaObtida;
        const payload = {
            userUid,
            matriculaId,
            courseId,
            courseDocId: cursoDoc.id,
            provaId: cleanProvaId,
            respostas: data.respostas,
            detalhes,
            notaObtida,
            pontuacaoMaxima: pontuacaoMaximaProva,
            respondidaEm: new Date(),
        };
        const docRef = await matriculaRef.collection('RespostasProvas').add(payload);
        const notaProvasAtual = matriculaData.notaProvas ?? 0;
        const novaNotaProvas = notaProvasAtual + notaObtida;
        const notaAtividades = matriculaData.notaAtividades ?? 0;
        const notaFinalCurso = Math.round((notaAtividades * 0.4 + novaNotaProvas * 0.6) * 100) / 100;
        await matriculaRef.update({
            notaProvas: novaNotaProvas,
            notaFinalCurso,
        });
        this.logger.log(`✅ Prova respondida com sucesso! Nota: ${notaObtida}/${pontuacaoMaximaProva}`);
        try {
            const tokenSnap = await this.firestore.collection('UserNotificationTokens').doc(userUid).get();
            if (tokenSnap.exists && tokenSnap.data()?.token) {
                await this.notificaçãoService.sendToToken(tokenSnap.data().token, {
                    title: 'Prova Entregue',
                    body: `Sua nota na prova foi: ${notaObtida}`,
                    data: { courseId, provaId: cleanProvaId },
                });
            }
        }
        catch (error) {
            this.logger.warn(`Falha ao enviar notificação: ${error.message}`);
        }
        return {
            id: docRef.id,
            mensagem: 'Prova enviada com sucesso.',
            nota: notaObtida,
            total: pontuacaoMaximaProva
        };
    }
    async getProvaComGabarito(instrutorUid, courseId, provaId) {
        const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
            .where('id', '==', courseId)
            .limit(1)
            .get();
        if (courseQuery.empty) {
            throw new common_1.NotFoundException('Curso não encontrado');
        }
        const courseDoc = courseQuery.docs[0];
        const courseData = courseDoc.data();
        if (courseData.ownerUid !== instrutorUid && courseData.instrutorUid !== instrutorUid) {
            throw new common_1.ForbiddenException('Acesso negado: Apenas o instrutor pode ver o gabarito.');
        }
        const provaRef = courseDoc.ref.collection(this.provasSubCollection).doc(provaId);
        const provaDoc = await provaRef.get();
        if (!provaDoc.exists) {
            throw new common_1.NotFoundException('Prova não encontrada');
        }
        const [questoesSnap, gabaritosSnap] = await Promise.all([
            provaRef.collection(this.questaoProvasSubCollection).orderBy('createdAt').get(),
            provaRef.collection('Gabaritos').get()
        ]);
        const gabaritosMap = new Map();
        gabaritosSnap.docs.forEach((doc) => gabaritosMap.set(doc.id, doc.data()));
        const questoes = questoesSnap.docs.map((doc) => {
            const q = doc.data();
            const g = gabaritosMap.get(doc.id);
            return {
                id: doc.id,
                enunciado: q.enunciado,
                tipo: q.tipo,
                opcoes: q.opcoes,
                respostaCorreta: g?.respostaCorreta ?? null,
                pontuacaoMaxima: g?.pontuacaoMaxima ?? 0,
                pesoNaNota: g?.pesoNaNota ?? 1
            };
        });
        return {
            prova: {
                id: provaId,
                ...provaDoc.data()
            },
            questoes
        };
    }
    async updateProva(instrutorUid, courseId, provaId, data) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encotrado para este instrutor');
        }
        const provaRef = courseRef.collection(this.provasSubCollection).doc(provaId);
        const provaDoc = await provaRef.get();
        if (!provaDoc.exists) {
            throw new common_1.NotAcceptableException('Prova não encontrada');
        }
        const payload = { ...data, updatedAt: new Date() };
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        await provaRef.update(payload);
        const updated = await provaRef.get();
        return { id: updated.id, ...updated.data() };
    }
    async deleteProva(instrutorUid, courseId, provaId) {
        console.log('deleteProva =>', { instrutorUid, courseId, provaId });
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const provaRef = courseRef.collection(this.provasSubCollection).doc(provaId);
        const provaDoc = await provaRef.get();
        const provaData = provaDoc.data();
        if (!provaData.deleted) {
            throw new common_1.NotAcceptableException('A prova precisar estar arquivada antes de ser deletada');
        }
        const deleteSubCollection = async (colName) => {
            const colRef = provaRef.collection(colName);
            const snap = await colRef.get();
            if (snap.empty)
                return;
            const batch = this.firestore.batch();
            snap.docs.forEach((d) => batch.delete(d.ref));
            await batch.commit();
        };
        await deleteSubCollection(this.questaoProvasSubCollection);
        await deleteSubCollection('Gabaritos');
        const respostasSnap = await this.firestore
            .collection(this.respostasProvasCollection)
            .where('courseId', '==', courseId)
            .where('provaId', '==', provaId)
            .get();
        if (!respostasSnap.empty) {
            const batch = this.firestore.batch();
            respostasSnap.docs.forEach((d) => batch.delete(d.ref));
            await batch.commit();
        }
        await provaRef.delete();
        return { sucesso: 'prova deletada' };
    }
    async getBoletimDoAluno(userUid) {
        const matriculasSnap = await this.firestore.collectionGroup('alunos')
            .where('userUid', '==', userUid)
            .where('deleted', '!=', true)
            .get();
        const boletim = await Promise.all(matriculasSnap.docs.map(async (doc) => {
            const mat = doc.data();
            const courseId = mat.courseId || doc.ref.parent.parent?.id;
            let cursoInfo = { titulo: 'Curso Removido', capa: '' };
            if (courseId) {
                const cursoSnap = await this.firestore.collectionGroup('Cursos').where('id', '==', courseId).limit(1).get();
                if (!cursoSnap.empty) {
                    const cData = cursoSnap.docs[0].data();
                    cursoInfo = {
                        titulo: cData.titulo || cData.nome,
                        capa: cData.capa || cData.thumbnailUrl || ''
                    };
                }
            }
            const progresso = mat.progressoCurso || 0;
            const notaFinal = mat.notaFinalCurso || 0;
            let status = 'CURSANDO';
            if (progresso >= 100) {
                status = notaFinal >= 7 ? 'APROVADO' : 'REPROVADO';
            }
            return {
                matriculaId: doc.id,
                cursoId: courseId,
                titulo: cursoInfo.titulo,
                capa: cursoInfo.capa,
                progresso: `${progresso}%`,
                notaFinal: notaFinal.toFixed(1),
                status: status,
                conclusao: mat.dataConclusao?.toDate() || null
            };
        }));
        return { boletim };
    }
    async getRankingDoCurso(instrutorUid, courseId) {
        const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const snap = await this.firestore.collection(this.matriculasCollection).where('courseId', '==', courseId).get();
        if (snap.empty)
            return [];
        const alunos = await Promise.all(snap.docs.map(async (doc) => {
            const data = doc.data();
            const userUid = data.userUid;
            const user = await this.firebaseAdminService.getUserByUid(userUid);
            return {
                matriculasId: doc.id,
                userUid,
                nome: user.displayName ?? user.email,
                progressoCurso: data.progressoCurso ?? 0,
                notaAtividades: data.notaAtividades ?? 0,
                notaProva: data.notaProva ?? 0,
                notaFinalCurso: data.notaFinalCurso ?? 0,
                createdAt: data.createdAt && typeof data.createdAt.toDate === 'function' ?
                    data.createdAt.toDate().toISOString() : null,
            };
        }));
        alunos.sort((a, b) => (b.notaFinalCurso || 0) - (a.notaFinalCurso || 0));
        return alunos.map((a, index) => ({
            posição: index + 1,
            ...a,
        }));
    }
    async getBoletimDetalhadoAlunoCurso(userUid, courseId) {
        const matriculasSnap = await this.firestore.collection(this.matriculasCollection).where('userUid', '==', userUid).
            where('courseId', '==', courseId).limit(1).get();
        if (matriculasSnap.empty) {
            throw new common_1.NotAcceptableException('Você não está matriculado neste curso.');
        }
        const matriculasDoc = matriculasSnap.docs[0];
        const mData = matriculasDoc.data();
        const respAtivSnap = await this.firestore.collection(this.respostasAtividadesCollection).where('userUid', '==', userUid).
            where('courseId', '==', courseId).get();
        const atividades = respAtivSnap.docs.map((doc) => {
            const d = doc.data();
            return {
                id: d.aulaId,
                atividadeId: d.atividadeId,
                respostaAluno: d.respostaAluno,
                correta: d.correta,
                notaObtida: d.notaObtida ?? 0,
                pesoNaNota: d.pesoNaNota ?? 0,
                respondidaEm: d.respondidasEm && typeof d.respondidaEm.toDate === 'function' ?
                    d.respondidaEm.toDate().toISOString() : null,
            };
        });
        const resProvasSnap = await this.firestore.collection(this.respostasProvasCollection).where('userUid', '==', userUid).
            where('courseId', '==', courseId).get();
        const provas = resProvasSnap.docs.map((doc) => {
            const d = doc.data();
            return {
                id: doc.id,
                provaId: d.provaId,
                notaObtida: d.notaObtida ?? 0,
                pontuaçãoMaxima: d.pontuaçãoMaxima ?? 0,
                respondidaEm: d.respondidasEm && typeof d.respondidasEm.toDate === 'function' ?
                    d.respondidaEm.toDate().toISOString() : null,
                detalhes: d.detalhes ?? [],
            };
        });
        return {
            matriculas: {
                id: matriculasDoc.id,
                courseId,
                userUid,
                progressoCurso: mData.progressoCurso ?? 0,
                totalAulas: mData.totalAulas ?? 0,
                aulasConcluidas: mData.aulasConcluidas ?? 0,
                notaAtividades: mData.notaAtividades ?? 0,
                notaProva: mData.notaProva ?? 0,
                notaFinalCurso: mData.notaFinalCurso ?? 0,
                createdAt: mData.createdAt && typeof mData.createdAt.toDate === 'function'
                    ? mData.createdAt.toDate().toISOString() : null,
            },
            atividades,
            provas,
        };
    }
    async getAllMaterias() {
        const snapshot = await this.firestore
            .collection(this.materiasCollection)
            .get();
        if (snapshot.empty)
            return [];
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                nome: data.nome,
            };
        });
    }
    async getCoursesByMateria(materia) {
        const snapshot = await this.firestore
            .collection(this.materiasCollection)
            .doc(materia)
            .collection('Cursos')
            .where('published', '==', true)
            .where('deleted', '==', false)
            .get();
        if (snapshot.empty)
            return [];
        return snapshot.docs.map((doc) => this.sanitizeCursoPublico(doc));
    }
    async moveCurso(nomeAtual, novoNome) {
        this.logger.log(`🔄 RENOMEANDO MATÉRIA: ${nomeAtual} -> ${novoNome}`);
        const oldRef = this.firestore.collection(this.materiasCollection).doc(nomeAtual);
        const newRef = this.firestore.collection(this.materiasCollection).doc(novoNome);
        const oldSnap = await oldRef.get();
        if (!oldSnap.exists) {
            throw new common_1.NotFoundException(`A matéria "${nomeAtual}" não foi encontrada.`);
        }
        const newSnap = await newRef.get();
        if (newSnap.exists) {
            throw new common_1.ConflictException(`Já existe uma matéria chamada "${novoNome}". Escolha outro nome.`);
        }
        await newRef.set({
            ...oldSnap.data(),
            nome: novoNome,
            id: novoNome,
            updatedAt: new Date()
        });
        const cursosSnap = await oldRef.collection(this.cursosCollection).get();
        for (const cursoDoc of cursosSnap.docs) {
            const cursoId = cursoDoc.id;
            const dadosCurso = cursoDoc.data();
            const oldCursoRef = oldRef.collection(this.cursosCollection).doc(cursoId);
            const newCursoRef = newRef.collection(this.cursosCollection).doc(cursoId);
            await newCursoRef.set({
                ...dadosCurso,
                Materia: novoNome,
                materia: novoNome,
                updatedAt: new Date()
            });
            const aulasSnap = await oldCursoRef.collection(this.aulasSubCollection).get();
            for (const aula of aulasSnap.docs) {
                await newCursoRef.collection(this.aulasSubCollection).doc(aula.id).set(aula.data());
                const ativSnap = await aula.ref.collection(this.atividadeSubCollection).get();
                const promisesAtiv = ativSnap.docs.map(ativ => newCursoRef.collection(this.aulasSubCollection).doc(aula.id)
                    .collection(this.atividadeSubCollection).doc(ativ.id).set(ativ.data()));
                await Promise.all(promisesAtiv);
                const deleteAtivPromises = ativSnap.docs.map(d => d.ref.delete());
                await Promise.all(deleteAtivPromises);
                await aula.ref.delete();
            }
            const provasSnap = await oldCursoRef.collection(this.provasSubCollection).get();
            for (const prova of provasSnap.docs) {
                await newCursoRef.collection(this.provasSubCollection).doc(prova.id).set(prova.data());
                const qSnap = await prova.ref.collection(this.questaoProvasSubCollection).get();
                const promisesQ = qSnap.docs.map(q => newCursoRef.collection(this.provasSubCollection).doc(prova.id)
                    .collection(this.questaoProvasSubCollection).doc(q.id).set(q.data()));
                await Promise.all(promisesQ);
                const deleteQPromises = qSnap.docs.map(d => d.ref.delete());
                await Promise.all(deleteQPromises);
                await prova.ref.delete();
            }
            await oldCursoRef.delete();
        }
        await oldRef.delete();
        return {
            success: true,
            message: `Matéria renomeada com sucesso de "${nomeAtual}" para "${novoNome}". ${cursosSnap.size} cursos migrados.`
        };
    }
    async renomearMateria(materiaId, novoNome) {
        const docRef = this.firestore.collection(this.materiasCollection).doc(materiaId);
        const snap = await docRef.get();
        if (!snap.exists) {
            throw new common_1.NotAcceptableException('Matéria não encontrada');
        }
        await docRef.update({
            nome: novoNome,
            updatedAt: new Date()
        });
        return { sucesso: true, mensagem: `Matéria renomeada para ${novoNome}` };
    }
    async criaComentario(userUid, data) {
        const matriculasRef = this.firestore.collection('Matriculas').doc(data.courseId).collection('alunos');
        const matriculasSnap = await matriculasRef
            .where('userUid', '==', userUid)
            .limit(1)
            .get();
        const matricula = matriculasSnap.docs[0];
        if (matriculasSnap.empty) {
            this.logger.warn(`Matricula não encontrada em:matriculas/${data.courseId}/alunos para user${userUid}`);
            throw new common_1.NotAcceptableException('Você não matriculado neste curso');
        }
        const user = await this.firebaseAdminService.getUserByUid(userUid);
        const isAula = data.targetTyper === 'aula';
        const aulaId = isAula ? data.targetId : undefined;
        let notaParaSalva = null;
        if (data.avaliação) {
            const avaliacoesRef = this.getAvaliacoesCollection(data.courseId, aulaId);
            const avaliacaoExistente = await avaliacoesRef.doc(userUid).get();
            if (avaliacaoExistente.exists) {
                throw new common_1.NotAcceptableException('Você já enviou uma avaliação para este conteúdo.Apenas comentários são permitidos agora.');
            }
            else {
                notaParaSalva = data.avaliação;
                await avaliacoesRef.doc(userUid).set({
                    nota: data.avaliação,
                    createdAt: new Date(),
                    username: user.displayName
                });
                await this.atualizarMediaAvaliacoes(data.courseId, aulaId, data.avaliação);
            }
        }
        const comentariosRef = this.getComentariosCollection(data.courseId, aulaId);
        const payload = {
            userUid,
            userName: user.displayName ?? user.email,
            userPhoto: user.photoURL ?? null,
            comentario: data.comentario,
            avaliacao: notaParaSalva,
            targetTyper: data.targetTyper,
            courseId: data.courseId,
            aulaId: aulaId ?? null,
            createdAt: new Date(),
            updatedAt: new Date(),
            isEdited: false,
            deleted: false,
        };
        Object.keys(payload).forEach(k => payload[k] === undefined && delete payload[k]);
        const docRef = await comentariosRef.add(payload);
        return { id: docRef.id, ...payload };
    }
    async getComentarios(courseId, aulaId, limit = 20) {
        const collectionRef = this.getComentariosCollection(courseId, aulaId);
        const snapshot = await collectionRef
            .where('deleted', '!=', true)
            .orderBy('createdAt', 'desc')
            .limit(limit)
            .get();
        const comentario = snapshot.docs.map(doc => this.sanitizeComentario(doc));
        return comentario;
    }
    async editarComentario(courseId, aulaId, comentarioId, userUid, data) {
        const comentariosRef = this.getComentariosCollection(courseId, aulaId || undefined);
        const docRef = comentariosRef.doc(comentarioId);
        const doc = await docRef.get();
        if (!doc.exists) {
            throw new common_1.NotAcceptableException('Comentario não encontrado');
        }
        const docData = doc.data();
        if (docData?.userUid !== userUid) {
            throw new common_1.NotAcceptableException('Você não tem permissão para editar este comentário');
        }
        await docRef.update({
            comentario: data.comentario,
            updatedAt: new Date(),
            isEdited: true
        });
        return { id: comentarioId, ...docData, ...data, isEdited: true };
    }
    async deletaComentario(courseId, aulaId, comentarioId, userUid, role) {
        const comentariosRef = this.getComentariosCollection(courseId, aulaId || undefined);
        const docRef = comentariosRef.doc(comentarioId);
        const doc = await docRef.get();
        if (!doc.exists)
            throw new common_1.NotAcceptableException('Comentários não encontrado');
        const data = doc.data();
        const isOwner = data?.userUid === userUid;
        const isStaff = ['ADMIN', 'Instrutor'].includes(role);
        if (!isOwner && !isStaff) {
            throw new common_1.NotAcceptableException('Sem permissão');
        }
        await docRef.delete();
        return { sucesso: true };
    }
    async cursosDoInstrutor(userUid) {
        this.logger.log(`🔍 Buscando cursos do instrutor: ${userUid}`);
        const snapshot = await this.firestore.collectionGroup(this.cursosCollection)
            .where('ownerUid', '==', userUid)
            .where('deleted', '!=', true)
            .get();
        if (snapshot.empty) {
            return [];
        }
        const cursosComDados = await Promise.all(snapshot.docs.map(async (doc) => {
            const data = doc.data();
            let totalAlunosReal = 0;
            try {
                const countSnap = await this.firestore
                    .collection(this.matriculasCollection)
                    .doc(doc.id)
                    .collection('alunos')
                    .count()
                    .get();
                totalAlunosReal = countSnap.data().count;
            }
            catch (e) {
                this.logger.warn(`Erro ao contar alunos do curso ${doc.id}: ${e.message}`);
            }
            return {
                id: doc.id,
                internoId: data.id,
                titulo: data.titulo,
                descricao: data.descrição || data.descricao,
                materia: data.Materia,
                professor: data.professor,
                status: data.status || 'Rascunho',
                published: data.published,
                totalAulas: data.totalAulas || 0,
                totalAlunos: totalAlunosReal,
                criadoEm: data.createdAt?.toDate() || null,
                arquivadoEm: data.arquivadoEm?.toDate() || null
            };
        }));
        return cursosComDados;
    }
};
exports.CoursesService = CoursesService;
exports.CoursesService = CoursesService = CoursesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_admin_service_1.FirebaseAdminService,
        notifica_ao_service_1.NotificaçãoService,
        event_emitter_1.EventEmitter2])
], CoursesService);
//# sourceMappingURL=courses.service.js.map