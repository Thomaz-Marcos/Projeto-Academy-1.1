"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CoursesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoursesService = void 0;
const common_1 = require("@nestjs/common");
const firebase_admin_service_1 = require("../firebase-admin/firebase-admin.service");
const notifica_ao_service_1 = require("../notifica\u00E7\u00E3o/notifica\u00E7ao.service");
let CoursesService = CoursesService_1 = class CoursesService {
    firebaseAdminService;
    notificaçãoService;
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
    constructor(firebaseAdminService, notificaçãoService) {
        this.firebaseAdminService = firebaseAdminService;
        this.notificaçãoService = notificaçãoService;
    }
    get firestore() {
        return this.firebaseAdminService.getFirebase();
    }
    async createCourses(ownerUid, data) {
        const payload = {
            ...data,
            ownerUid: ownerUid,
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
        const docRef = await this.firestore
            .collection(this.cursosCollection)
            .add(payload);
        this.logger.log(`Curso Criado: ${docRef.id} por ${ownerUid}`);
        const snap = await docRef.get();
        return { id: docRef.id, ...snap.data() };
    }
    async getCoursesByuser(userUid) {
        const matriculasSnap = await this.firestore.collection(this.matriculasCollection).where('userUid', '==', userUid).get();
        if (matriculasSnap.empty) {
            return [];
        }
        const courseIds = matriculasSnap.docs.map((doc) => doc.data().courseId);
        const cursosRef = this.firestore.collection(this.cursosCollection);
        const cursosSnap = await cursosRef.where('__name__', 'in', courseIds).get();
        return cursosSnap.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));
    }
    async updateCourses(id, ownerUid, data, role) {
        const docRef = this.firestore.collection(this.cursosCollection).doc(id);
        const snap = await docRef.get();
        if (!snap.exists) {
            throw new common_1.NotAcceptableException('Curso não encontrado');
        }
        if (role !== 'ADMIN' && snap.data()?.ownerUid !== ownerUid) {
            throw new common_1.NotAcceptableException('Curso não pertece a você');
        }
        const payload = {
            ...data,
            updatedAt: new Date(),
        };
        await docRef.update(payload);
        return { id, ...snap.data(), ...payload };
    }
    async arquivaCourses(instrutorUid, courseId, role) {
        const cursoRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const cursoSnap = await cursoRef.get();
        if (!cursoSnap.exists) {
            throw new common_1.NotAcceptableException('Curso não encontrado');
        }
        if (role !== 'ADMIN' && cursoSnap.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não pertece a você');
        }
        const rootArquivado = this.firestore.collection(this.arquivadosCollection).doc(courseId);
        const batch = this.firestore.batch();
        batch.set(rootArquivado.collection('Curso').doc(courseId), cursoSnap.data(), {
            merge: true
        });
        const aulasSnap = await cursoRef.collection(this.aulasSubCollection).get();
        aulasSnap.docs.forEach(async (aulaDoc) => {
            batch.set(rootArquivado.collection('Aulas').doc(aulaDoc), aulaDoc.data(), {
                merge: true
            });
            const atividadesRef = aulaDoc.ref.collection(this.atividadeSubCollection);
            const atividadesSnap = await atividadesRef.get();
            atividadesSnap.docs.forEach(atividadeDoc => batch.set(rootArquivado.collection('Aulas').doc(aulaDoc.id).collection(this.atividadeSubCollection)
                .doc(atividadeDoc.id), atividadeDoc.data(), { merge: true }));
        });
        const provasSnap = await cursoRef.collection(this.provasSubCollection).get();
        provasSnap.docs.forEach(async (provaDoc) => {
            batch.set(rootArquivado.collection('Provas').doc(provaDoc.id), provaDoc.data(), { merge: true });
            const questoesRef = provaDoc.ref.collection(this.questaoProvasSubCollection);
            const questoesSnap = await questoesRef.get();
            questoesSnap.docs.forEach(questaoDoc => batch.set(rootArquivado.collection('Provas').doc(provaDoc.id).collection(this.questaoProvasSubCollection).doc(questaoDoc.id), questaoDoc.data(), { merge: true }));
        });
        await batch.commit();
        await this.deletaCourses(courseId, instrutorUid, role);
        return { sucesso: 'Curso arquivado' };
    }
    async deletaCourses(id, ownerUid, role) {
        const docRef = this.firestore.collection(this.cursosCollection).doc(id);
        const snap = await docRef.get();
        if (!snap.exists) {
            throw new common_1.NotAcceptableException('Curso não encontrado');
        }
        if (role !== 'ADMIN' && snap.data()?.ownerUid !== ownerUid) {
            throw new common_1.NotAcceptableException('Curso não pertece a você');
        }
        const data = snap.data();
        if (!data.deleted) {
            throw new common_1.NotAcceptableException('Curso precisa estar aquivada antes de ser deletada');
        }
        await docRef.delete();
        return { sucesso: 'curso deleta' };
    }
    async reativaCourse(courseId, ownerUid, role) {
        const rootArquivado = this.firestore.collection(this.arquivadosCollection).doc(courseId);
        const cursoArquivadosRef = rootArquivado.collection('Cursos').doc(courseId);
        const cursoArquivadossnap = await cursoArquivadosRef.get();
        if (!cursoArquivadossnap.exists) {
            throw new common_1.NotAcceptableException('Curso não encontrado');
        }
        if (role !== "ADMIN" && cursoArquivadossnap.data()?.ownerUid !== ownerUid) {
            throw new common_1.NotAcceptableException('Curso não pertece a você');
        }
        const data = cursoArquivadossnap.data();
        if (!data.deleted) {
            throw new common_1.NotAcceptableException('Curso não está aquivado');
        }
        const novoCursoRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        await novoCursoRef.set({
            ...data,
            deleted: false,
            deletedAt: null,
            reactivatedAt: new Date(),
        }, { merge: true });
        return { sucesso: 'Curso reativado' };
    }
    async moverSubDosArquivados(rootArquivado, cursoRef) {
        const tipos = ['Aulas', 'Provas'];
        for (const tipo of tipos) {
            const subArquivada = await rootArquivado.collection(tipo).get();
            const batch = this.firestore.batch();
            subArquivada.docs.forEach(doc => {
                const origemRef = cursoRef.collection(tipo).doc(doc.id);
                batch.set(origemRef, doc.data(), { merge: true });
                doc.ref.collection('Atividade').get().then(sub => {
                    sub.docs.forEach(ss => batch.set(origemRef.collection('Atividade').doc(ss.id), ss.data()));
                });
                doc.ref.collection('Questoes').get().then(sub => {
                    sub.docs.forEach(ss => batch.set(origemRef.collection('Questoes').doc(ss.id), ss.id()));
                });
            });
            await batch.commit();
        }
    }
    async getAllPublished() {
        const snapshot = await this.firestore
            .collection(this.cursosCollection)
            .where('published', '==', true)
            .where('deleted', '==', false)
            .get();
        return snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));
    }
    async getAlunosDoCurso(instrutorUId, courseId) {
        let courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get();
        if (!courseDoc.exists) {
            courseDoc = await this.firestore.collection(this.arquivadosCollection).doc(courseId).collection('Cursos').doc(courseId).get();
        }
        if (!courseDoc.exists ||
            courseDoc.data()?.ownerUid !== instrutorUId) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const snap = await this.firestore
            .collection(this.matriculasCollection)
            .where('courseId', '==', courseId)
            .where('deleted', '!=', true)
            .get();
        const alunos = await Promise.all(snap.docs.map(async (doc) => {
            const data = doc.data();
            const userUid = data.userUid;
            const user = await this.firebaseAdminService.getUserByUid(userUid);
            return {
                id: doc.id,
                userUid,
                courseId: data.courseId,
                nome: user.displayName,
                email: user.email,
            };
        }));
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
        const docRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const snap = await docRef.get();
        if (!snap.exists) {
            throw new common_1.NotAcceptableException('Curso não encontrado');
        }
        const payload = {
            ownerUid: novoInstrutorUid,
            updatedAt: new Date(),
        };
        await docRef.update(payload);
        return { id: snap.id, ...snap.data(), ...payload };
    }
    async matriculasUserCourse(userUid, courseId) {
        const snap = await this.firestore
            .collection(this.matriculasCollection)
            .where('userUid', '==', userUid)
            .where('courseId', '==', courseId)
            .get();
        if (!snap.empty) {
            return {
                sucesso: false,
                message: 'Usuário já está matriculado neste curso',
            };
        }
        const courseDoc = await this.firestore
            .collection(this.cursosCollection)
            .doc(courseId)
            .get();
        if (!courseDoc.exists) {
            throw new common_1.NotAcceptableException('Curso não encontrado');
        }
        const courseData = courseDoc.data();
        const courseTitle = courseData.titulo ?? courseData.nome ?? courseData.title;
        const instrutorUid = courseData.ownerUid;
        const aluno = await this.firebaseAdminService.getUserByUid(userUid);
        const instrutor = await this.firebaseAdminService.getUserByUid(instrutorUid);
        const aulasSnap = await this.firestore
            .collection(this.cursosCollection)
            .doc(courseId)
            .collection(this.aulasSubCollection)
            .get();
        const totalAulas = aulasSnap.size;
        const payload = {
            userUid,
            userName: aluno.displayName ?? aluno.email,
            instrutorUid,
            instrutorName: instrutor.displayName ?? instrutor.email,
            courseId,
            courseTitle,
            totalAulas,
            aulasConcluidas: 0,
            aulasConcluidasIds: [],
            progressoCurso: 0,
            notaFinalCurso: null,
            notaAtividades: 0,
            notaProvas: 0,
            createdAt: new Date(),
        };
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        const docRef = await this.firestore
            .collection(this.matriculasCollection)
            .add(payload);
        try {
            const tokenSnap = await this.firestore.collection('UserNotificationTokens').doc(userUid).get();
            const token = tokenSnap.data()?.token;
            if (token) {
                await this.notificaçãoService.sendToToken(token, {
                    title: 'matricula confirmada',
                    body: `Você foi matriculado no curso ${courseId}`,
                    data: { courseId },
                });
            }
        }
        catch (e) {
            this.logger.warn('Falha ao enviar notificação de matricula', e);
        }
        return { sucesso: true, id: docRef.id, ...payload };
    }
    async getCourseAulasForUser(userUid, courseId) {
        const matriculaSnap = await this.firestore
            .collection(this.matriculasCollection)
            .where('userUid', '==', userUid)
            .where('courseId', '==', courseId).where('deleted', '!=', true)
            .limit(1)
            .get();
        if (matriculaSnap.empty) {
            throw new common_1.NotAcceptableException('Você não está matriculado neste curso');
        }
        const matriculaData = matriculaSnap.docs[0].data();
        const courseDoc = await this.firestore
            .collection(this.cursosCollection)
            .doc(courseId)
            .get();
        if (!courseDoc.exists) {
            throw new common_1.NotAcceptableException('Curso não encontrado');
        }
        const courseData = courseDoc.data();
        const aulasSnap = await this.firestore
            .collection(this.cursosCollection)
            .doc(courseId)
            .collection(this.aulasSubCollection)
            .orderBy('ordem')
            .get();
        const aulas = aulasSnap.docs.map((doc) => {
            const data = doc.data();
            const createdAt = data.createAt && typeof data.createAt.toDate === 'function'
                ? data.createAt.toDate().toISOString()
                : null;
            return {
                id: doc.id,
                titulo: data.titulo,
                descricao: data.descrição,
                ordem: data.ordem,
                tipo: data.tipo,
                linkConteudo: data.pdfUrl || data.videoUrl || data.liveUrl || null,
                criadaEm: createdAt,
            };
        });
        return {
            curso: {
                id: courseId,
                titulo: courseData.title,
                progresso: matriculaData.progressoCurso ?? 0,
                totalAulas: matriculaData.totalAulas ?? aulas.length,
                aulasConcluidas: matriculaData.aulasConcluidas ?? 0,
                notaFinalCurso: matriculaData.notaFinalCurso ?? null,
            },
            aulas,
        };
    }
    async createAulas(instrutorUid, courseId, data) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const courseData = courseDoc.data();
        const totalAulas = courseData.totalAulas ?? 0;
        const aulasSnap = await courseRef.collection(this.aulasSubCollection).get();
        const aulasCriadas = aulasSnap.size;
        if (totalAulas > 0 && aulasCriadas >= totalAulas) {
            throw new common_1.NotAcceptableException('Número máximo de aulas para este curso já foi atingido');
        }
        const aulasRef = courseRef.collection(this.aulasSubCollection);
        const payload = { ...data, createdAt: new Date() };
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        const docRef = await aulasRef.add(payload);
        const snap = await docRef.get();
        return { id: docRef.id, ...snap.data() };
    }
    async updateAula(instrutorUId, courseId, aulaId, data) {
        const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUId) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const docRef = this.firestore.collection(this.cursosCollection).doc(courseId).collection(this.aulasSubCollection).doc(aulaId);
        const snap = await docRef.get();
        if (!snap.exists) {
            throw new common_1.NotAcceptableException('Aula não encontrada');
        }
        const payload = {
            ...data,
            updateAt: new Date(),
        };
        Object.keys(payload).forEach((key) => {
            if (payload[key] === undefined)
                delete payload[key];
        });
        await docRef.update(payload);
        const updated = await docRef.get();
        return { id: updated.id, ...updated.data() };
    }
    async concluirAula(userUid, courseId, aulaId) {
        if (!aulaId || typeof aulaId !== 'string') {
            throw new common_1.NotAcceptableException('Aula inválida');
        }
        const result = await this.firestore.runTransaction(async (transaction) => {
            const matriculasRef = this.firestore.collection(this.matriculasCollection);
            const snap = await transaction.get(matriculasRef
                .where('userUid', '==', userUid)
                .where('courseId', '==', courseId)
                .limit(1));
            if (snap.empty) {
                throw new common_1.NotAcceptableException('Você não está matriculado neste curso');
            }
            const docRef = snap.docs[0].ref;
            const data = snap.docs[0].data();
            const aulasConcluidasIds = (data.aulasConcluidasIds ?? []).filter(Boolean);
            if (aulasConcluidasIds.includes(aulaId)) {
                return {
                    sucesso: true,
                    progressoCurso: data.progressoCurso ?? 0,
                    aulasConcluidas: aulasConcluidasIds.length,
                    totalAulas: data.totalAulas ?? 0,
                    mensagem: 'Aula já estava concluída',
                };
            }
            const totalAulas = data.totalAulas ?? 0;
            const novasConcluidasIds = [...aulasConcluidasIds, aulaId];
            const aulasConcluidas = novasConcluidasIds.length;
            const progressoCurso = totalAulas > 0 ? Math.round((aulasConcluidas / totalAulas) * 100) : 0;
            transaction.update(docRef, {
                aulasConcluidasIds: novasConcluidasIds,
                aulasConcluidas,
                progressoCurso,
            });
            return {
                sucesso: true,
                progressoCurso,
                aulasConcluidas,
                totalAulas,
            };
        });
        try {
            const tokenSnap = await this.firestore
                .collection('UserNotificationTokens')
                .doc(userUid)
                .get();
            const token = tokenSnap.data()?.token;
            if (token) {
                await this.notificaçãoService.sendToToken(token, {
                    title: 'Aula concluída',
                    body: 'Você concluiu uma aula do curso.',
                    data: { courseId, aulaId },
                });
            }
        }
        catch (e) {
            this.logger.warn('Falha ao enviar notificação de aula concluída', e);
        }
        return result;
    }
    async arquivaAula(instrutorUId, courseId, aulaId, body) {
        if (!aulaId || typeof aulaId !== "string") {
            throw new common_1.NotAcceptableException('Aula inválida');
        }
        const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUId) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const docRef = this.firestore.collection(this.cursosCollection).doc(courseId).collection(this.aulasSubCollection).doc(aulaId);
        const snap = await docRef.get();
        if (!snap.exists) {
            throw new common_1.NotAcceptableException('Aula não encontrada');
        }
        await docRef.update({
            deleted: true,
            deletedAt: new Date(),
        });
        return { sucesso: 'Aula arquivada' };
    }
    async deletaAula(instrutorUId, courseId, aulaId, body) {
        if (!aulaId || typeof aulaId !== "string") {
            throw new common_1.NotAcceptableException('Aula inválida');
        }
        const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUId) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const docRef = this.firestore.collection(this.cursosCollection).doc(courseId).collection(this.aulasSubCollection).doc(aulaId);
        const snap = await docRef.get();
        if (!snap.exists) {
            throw new common_1.NotAcceptableException('Aula não encontrada');
        }
        const data = snap.data();
        if (!data.deleted) {
            throw new common_1.NotAcceptableException('Aula precisa estar aquivada antes de ser deletada');
        }
        await docRef.delete();
        return { sucesso: 'Aula deleta' };
    }
    async createAtividade(instrutorUId, courseId, aulaId, data) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUId) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const aulaRef = courseRef.collection(this.aulasSubCollection).doc(aulaId);
        const aulaDoc = await aulaRef.get();
        if (!aulaDoc.exists) {
            throw new common_1.NotAcceptableException('Aula não encontrada');
        }
        const atividadesRef = aulaRef.collection(this.atividadeSubCollection);
        const payload = { ...data, createAt: new Date() };
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        const docRef = await atividadesRef.add(payload);
        const snap = await docRef.get();
        return { id: docRef.id, ...snap.data() };
    }
    async updateAtividade(instrutorUId, courseId, aulaId, atividadeId, data) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUId) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const aulaRef = courseRef.collection(this.aulasSubCollection).doc(aulaId);
        const aulaDoc = await aulaRef.get();
        if (!aulaDoc.exists) {
            throw new common_1.NotAcceptableException('Aula não encontrado');
        }
        const docRef = aulaRef.collection(this.atividadeSubCollection).doc(atividadeId);
        const snap = await docRef.get();
        if (!snap.exists) {
            throw new common_1.NotAcceptableException('Atividade não encontrada');
        }
        const payload = { ...data, updateAt: new Date() };
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        await docRef.update(payload);
        const updated = await docRef.get();
        return { id: updated.id, ...updated.data() };
    }
    async arquivaAtividade(instrutorUid, courseId, aulaId, atividadeId) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const aulasRef = courseRef.collection(this.aulasSubCollection).doc(aulaId);
        const aulaDoc = await aulasRef.get();
        if (!aulaDoc.exists) {
            throw new common_1.NotAcceptableException('Aula não encontrada');
        }
        const atividadesRef = aulasRef.collection(this.atividadeSubCollection).doc(atividadeId);
        const snap = await atividadesRef.get();
        if (!snap.exists) {
            throw new common_1.NotAcceptableException('Atividade não encontrada');
        }
        await atividadesRef.update({
            deleted: true,
            deletedAt: new Date(),
        });
        return { sucesso: 'Atividade arquivada' };
    }
    async reativaAtividade(instrutorUid, courseId, aulaId, atividadeId) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const aulasRef = courseRef.collection(this.aulasSubCollection).doc(aulaId);
        const aulaDoc = await aulasRef.get();
        if (!aulaDoc.exists) {
            throw new common_1.NotAcceptableException('Aula não encontrada');
        }
        const atividadesRef = aulasRef.collection(this.atividadeSubCollection).doc(atividadeId);
        const snap = await atividadesRef.get();
        if (!snap.exists) {
            throw new common_1.NotAcceptableException('Atividade não encontrada');
        }
        const data = snap.data();
        if (!data.deleted) {
            throw new common_1.NotAcceptableException('Atividade não está arquivada');
        }
        await atividadesRef.update({
            deleted: false,
            deletedAt: null,
            reactivatedAt: new Date(),
        });
        return { sucesso: 'Atividade reativada' };
    }
    async deleteAtividade(instrutorUId, courseId, aulaId, atividadeId) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUId) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const aulasRef = courseRef.collection(this.aulasSubCollection).doc(aulaId);
        const aulaDoc = await aulasRef.get();
        if (!aulaDoc.exists) {
            throw new common_1.NotAcceptableException('Aula não encontrada');
        }
        const atividadeRef = aulasRef.collection(this.atividadeSubCollection).doc(atividadeId);
        const snap = await atividadeRef.get();
        if (!snap.exists) {
            throw new common_1.NotAcceptableException('Atividade não encotrada');
        }
        const data = snap.data();
        if (!data.deleted) {
            throw new common_1.NotAcceptableException('Atividade precisar estar arquivada antes de ser deletada');
        }
        await atividadeRef.delete();
        return { sucesso: 'Atividade deletada' };
    }
    async getAtividadesDaAula(userUid, courseId, aulaId) {
        this.logger.debug(`getAtividadesDaAula userUid=${userUid} courseId=${courseId} aulaId=${aulaId}`);
        if (!userUid || !courseId) {
            throw new common_1.NotAcceptableException('Parâmetros inválidos para listar atividades');
        }
        const matriculaSnap = await this.firestore
            .collection(this.matriculasCollection)
            .where('userUid', '==', userUid)
            .where('courseId', '==', courseId).where('deleted', '!=', true)
            .limit(1)
            .get();
        if (matriculaSnap.empty) {
            throw new common_1.NotAcceptableException('Você não está matriculado neste curso');
        }
        const aulaRef = this.firestore
            .collection(this.cursosCollection)
            .doc(courseId)
            .collection(this.aulasSubCollection)
            .doc(aulaId);
        const aulaDoc = await aulaRef.get();
        if (!aulaDoc.exists) {
            throw new common_1.NotAcceptableException('Aula não encontrada');
        }
        const atividadesSnap = await aulaRef
            .collection(this.atividadeSubCollection).where('deleted', '!=', true)
            .orderBy('ordem')
            .get();
        const atividades = atividadesSnap.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));
        return {
            aula: {
                id: aulaId,
                ...aulaDoc.data(),
            },
            atividades,
        };
    }
    async responderAtividade(userUid, courseId, aulaId, atividadeId, data) {
        const matriculaSnap = await this.firestore
            .collection(this.matriculasCollection)
            .where('userUid', '==', userUid)
            .where('courseId', '==', courseId).where('deleted', '!=', true)
            .limit(1)
            .get();
        if (matriculaSnap.empty) {
            throw new common_1.NotAcceptableException('Você não está matriculado neste curso');
        }
        const matriculaRef = matriculaSnap.docs[0].ref;
        const matriculaId = matriculaSnap.docs[0].id;
        const atividadeRef = this.firestore
            .collection(this.cursosCollection)
            .doc(courseId)
            .collection(this.aulasSubCollection)
            .doc(aulaId)
            .collection(this.atividadeSubCollection)
            .doc(atividadeId);
        const atividadeDoc = await atividadeRef.get();
        if (!atividadeDoc.exists) {
            throw new common_1.NotAcceptableException('Atividade não encontrada');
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
            matriculaId,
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
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        const respRef = await this.firestore
            .collection(this.respostasAtividadesCollection)
            .add(payload);
        const matriculaAtualSnap = await matriculaRef.get();
        const mData = matriculaAtualSnap.data();
        const notaAtividadesAtual = mData.notaAtividades ?? 0;
        const novaNotaAtividades = notaAtividadesAtual + notaObtida * pesoNaNota;
        const notaProvas = mData.notaProvas ?? 0;
        const notaFinalCurso = Math.round((novaNotaAtividades * 0.4 + notaProvas * 0.6) * 100) / 100;
        await matriculaRef.set({
            notaAtividades: novaNotaAtividades,
            notaFinalCurso,
        }, { merge: true });
        try {
            const tokenSnap = await this.firestore.collection('UserNotificationTokens').doc(userUid).get();
            const token = tokenSnap.data()?.token;
            if (token) {
                await this.notificaçãoService.sendToToken(token, {
                    title: 'Atividade respondida',
                    body: `Sua atividade foi registrada e a nota foi atualizada`,
                    data: { courseId, aulaId, atividadeId },
                });
            }
        }
        catch (e) {
            this.logger.warn('Falha ao enviar notificação de atividade', e);
        }
        return { id: respRef.id, ...payload };
    }
    async createProva(instrutorUid, courseId, data) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curos não encontrado para este isntrutor');
        }
        const provasRef = courseRef.collection(this.provasSubCollection);
        const payload = { ...data, deleted: false, deletedAt: null, createdAt: new Date(), };
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        const docRef = await provasRef.add(payload);
        const snap = await docRef.get();
        return { id: docRef.id, ...snap.data() };
    }
    async CreateQuestaoProva(instrutorUid, courseId, provaId, data) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const provaRef = courseRef.collection(this.provasSubCollection).doc(provaId);
        const provaDoc = await provaRef.get();
        if (!provaDoc.exists) {
            throw new common_1.NotAcceptableException('Prova não encontrada');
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
            pontuaçãoMaxima: data.pontuaçãoMaxima,
            pesoNaNota: data.pesoNaNota ?? 1,
            createdAt: new Date(),
        };
        Object.keys(gabaritoPayload).forEach((k) => gabaritoPayload[k] === undefined && delete gabaritoPayload[k]);
        await gabaritosRef.doc(questaoDocRef.id).set(gabaritoPayload);
        const snap = await questaoDocRef.get();
        return { id: questaoDocRef.id, ...snap.data() };
    }
    async getProvaParaAluno(userUid, courseId, provaId) {
        const matriculasSnap = await this.firestore
            .collection(this.matriculasCollection)
            .where('userUid', '==', userUid)
            .where('courseId', '==', courseId).where('deleted', '!=', true)
            .limit(1)
            .get();
        if (matriculasSnap.empty) {
            throw new common_1.NotAcceptableException('Você não está matriculado neste curso');
        }
        const provaRef = this.firestore
            .collection(this.cursosCollection)
            .doc(courseId)
            .collection(this.provasSubCollection)
            .doc(provaId);
        const provaDoc = await provaRef.get();
        if (!provaDoc.exists) {
            throw new common_1.NotAcceptableException('Prova não encontrado');
        }
        const provaData = provaDoc.data();
        if (provaData.deleted) {
            throw new common_1.NotAcceptableException('Prova arquivada');
        }
        const questoesSnap = await provaRef
            .collection(this.questaoProvasSubCollection)
            .orderBy('enunciado')
            .get();
        const questoes = questoesSnap.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));
        return {
            prova: { id: provaId, ...provaData },
            questoes,
        };
    }
    async responderProva(userUid, courseId, provaId, data) {
        this.logger.debug(`responderProva userUid=${userUid} courseId=${courseId} provaId=${provaId}`);
        const matriculasSnap = await this.firestore.collection(this.matriculasCollection).where('userUid', '==', userUid)
            .where('courseId', '==', courseId).where('deleted', '!=', true)
            .limit(1).get();
        if (matriculasSnap.empty) {
            this.logger.warn(`Nenhuma matrícula para userUid=${userUid} courseId=${courseId}`);
            throw new common_1.NotAcceptableException('Você não está matriculado neste curso');
        }
        const matriculaRef = matriculasSnap.docs[0].ref;
        const matriculaId = matriculasSnap.docs[0].id;
        const provaRef = this.firestore
            .collection(this.cursosCollection)
            .doc(courseId)
            .collection(this.provasSubCollection)
            .doc(provaId);
        const provaDoc = await provaRef.get();
        if (!provaDoc.exists) {
            throw new common_1.NotAcceptableException('Prova não encontrada');
        }
        const questoesSnap = await provaRef
            .collection(this.questaoProvasSubCollection)
            .orderBy('enunciado')
            .get();
        const questoes = questoesSnap.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));
        if (questoes.length !== data.respostas.length) {
            throw new common_1.NotAcceptableException('Número de respostas inválido');
        }
        const gabaritosSnap = await provaRef.collection('Gabaritos').get();
        const gabaritosMap = new Map();
        gabaritosSnap.docs.forEach((doc) => gabaritosMap.set(doc.id, doc.data()));
        let notaObtida = 0;
        const detalhes = [];
        questoes.forEach((q, index) => {
            const respostaAluno = data.respostas[index];
            const gabarito = gabaritosMap.get(q.id);
            const tipo = q.tipo;
            const pontuaçãoMaxima = gabarito?.pontuaçãoMaxima ?? 0;
            const pesoNaNota = gabarito?.pesoNaNota ?? 1;
            let correta = null;
            let notaQuestao = 0;
            if (gabarito && (tipo === 'multipla_escolha' || tipo === 'verdadeiro_falso')) {
                if (gabarito.respostaCorreta !== undefined) {
                    correta = respostaAluno === gabarito.respostaCorreta;
                    notaQuestao = correta ? pontuaçãoMaxima * pesoNaNota : 0;
                }
            }
            else {
                correta = null;
                notaQuestao = 0;
            }
            notaObtida += notaQuestao;
            detalhes.push({
                questaoId: q.id,
                respostaAluno,
                respostaCorreta: gabarito?.respostaCorreta ?? null,
                correta,
                pontuaçãoMaxima,
                pesoNaNota,
                notaQuestao,
            });
        });
        const provaData = provaDoc.data();
        const pontuaçãoMaxima = provaData.pontuaçãoMaxima ?? notaObtida;
        const payload = {
            userUid,
            matriculaId,
            courseId,
            provaId,
            respostas: data.respostas,
            detalhes,
            notaObtida,
            pontuaçãoMaxima,
            respondidaEm: new Date(),
        };
        const docRef = await this.firestore
            .collection(this.respostasProvasCollection)
            .add(payload);
        const matriculaSnapAtual = await matriculaRef.get();
        const mData = matriculaSnapAtual.data();
        const notaProvasAtual = mData.notaProvas ?? 0;
        const novaNotaProvas = notaProvasAtual + notaObtida;
        const notaAtividades = mData.notaAtividades ?? 0;
        const notaFinalCurso = Math.round((notaAtividades * 0.4 + novaNotaProvas * 0.6) * 100) / 100;
        await matriculaRef.set({
            notaProvas: novaNotaProvas,
            notaFinalCurso,
        }, { merge: true });
        try {
            const tokenSnap = await this.firestore.collection('UserNotificationTokens').doc(userUid).get();
            const token = tokenSnap.data()?.token;
            if (token) {
                await this.notificaçãoService.sendToToken(token, {
                    title: 'Prova respondida',
                    body: `Sua nota da prova foi resgitrada: ${notaObtida}/${pontuaçãoMaxima}`,
                    data: { courseId, provaId },
                });
            }
        }
        catch (e) {
            this.logger.warn('Falha ao enviar notificação de prova', e);
        }
        return { id: docRef.id, ...payload };
    }
    async getProvasDoCurso(instrutorUid, courseId) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        if (courseDoc.data()?.deleted) {
            throw new common_1.NotAcceptableException('Curso arquivado');
        }
        const provasSnap = await courseRef.collection(this.provasSubCollection).where('deleted', '!=', true).
            orderBy('createdAt', 'desc').get();
        const provas = provasSnap.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        return { cursoId: courseId, provas };
    }
    async getProvasArquivadasDoCurso(instrutorUid, courseId) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        if (courseDoc.data()?.deleted) {
            throw new common_1.NotAcceptableException('Curso arquivado');
        }
        const provasSnap = await courseRef.collection(this.provasSubCollection).where('deleted', '==', true).
            orderBy('createdAt', 'desc').get();
        const provas = provasSnap.docs.map((doc) => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                arquivadaEm: data.deletedAt?.toDate?.().toISOString?.() ?? null,
            };
        });
        return { cursoId: courseId, provas };
    }
    async getTodasProvasDoCurso(instrutorUid, courseId) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        if (courseDoc.data()?.deleted) {
            throw new common_1.NotAcceptableException('Curso arquivado');
        }
        const provasSnap = await courseRef
            .collection(this.provasSubCollection)
            .orderBy('deleted', 'asc')
            .orderBy('createdAt', 'desc')
            .get();
        const provas = provasSnap.docs.map((doc) => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                status: data.deleted ? 'Arquivada' : 'Ativa',
                arquivadaEm: data.deletedAt?.toDate?.().toISOString?.() ?? null,
            };
        });
        return { courseId, provas };
    }
    async getProvaComGabarito(instrutorUid, courseId, provaId) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const provaRef = courseRef.collection(this.provasSubCollection).doc(provaId);
        const provaDoc = await provaRef.get();
        if (!provaDoc.exists) {
            throw new common_1.NotAcceptableException('Prova não encontrado');
        }
        const questoesSnap = await provaRef.collection(this.questaoProvasSubCollection).orderBy('enunciado').get();
        const gabaritosSnap = await provaRef.collection('Gabaritos').get();
        const gabaritosMap = new Map();
        gabaritosSnap.docs.forEach((doc) => gabaritosMap.set(doc.id, doc.data()));
        const questoes = await questoesSnap.docs.map((doc) => {
            const q = doc.data();
            const g = gabaritosMap.get(doc.id);
            return {
                id: doc.id,
                enunciado: q.enunciado,
                tipo: q.tipo,
                opcoes: q.opcoes,
                respostaCorreta: g?.respostaCorreta ?? null,
                pontuação: g?.pontuação ?? null,
            };
        });
        return {
            prova: { id: provaId, ...provaDoc.data() },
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
    async arquivaProva(instrutorUid, courseId, provaId) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const provaRef = courseRef.collection(this.provasSubCollection).doc(provaId);
        const provaDoc = await provaRef.get();
        if (!provaDoc.exists) {
            throw new common_1.NotAcceptableException('Prova não encontrada');
        }
        const provaData = provaDoc.data();
        if (provaData.deleted) {
            throw new common_1.NotAcceptableException('Prova já está arquivada');
        }
        await provaRef.update({
            deleted: true,
            deletedAt: new Date(),
        });
        return { sucesso: 'Prova arquivada' };
    }
    async reativaProva(instrutorUid, courseId, provaId) {
        const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
        const courseDoc = await courseRef.get();
        if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Curso não encontrado para este instrutor');
        }
        const provaRef = courseRef.collection(this.provasSubCollection).doc(provaId);
        const provaDoc = await provaRef.get();
        if (!provaDoc.exists) {
            throw new common_1.NotAcceptableException('Prova não encontrada');
        }
        const provaData = provaDoc.data();
        if (!provaData.deleted) {
            throw new common_1.NotAcceptableException('Prova não está arquivada');
        }
        await provaRef.update({
            deleted: false,
            deletedAt: null,
            reactivatedAt: new Date(),
        });
        return { sucesso: 'Prova reativada' };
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
        const snap = await this.firestore.collection(this.matriculasCollection).where('userUid', '==', userUid).get();
        if (snap.empty) {
            return [];
        }
        return snap.docs.map((doc) => {
            const data = doc.data();
            return {
                id: doc.id,
                courseId: data.courseId,
                courseTitle: data.courseTitle,
                progressoCurso: data.progressoCurso ?? 0,
                notaAtividades: data.notaAtividades ?? 0,
                notaProvas: data.notaProvas ?? 0,
                notaFinalCurso: data.notaFinalCurso ?? null,
                createdAt: data.createdAt && typeof data.createdAt.toDate === 'function' ?
                    data.createdAt.toDate().toISOString() : null,
            };
        });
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
};
exports.CoursesService = CoursesService;
exports.CoursesService = CoursesService = CoursesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_admin_service_1.FirebaseAdminService,
        notifica_ao_service_1.NotificaçãoService])
], CoursesService);
//# sourceMappingURL=courses.service.js.map