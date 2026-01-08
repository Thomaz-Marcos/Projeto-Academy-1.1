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
const event_emitter_1 = require("@nestjs/event-emitter");
let CoursesService = CoursesService_1 = class CoursesService {
    firebaseAdminService;
    notificaçãoService;
    eventEmitter2;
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
    constructor(firebaseAdminService, notificaçãoService, eventEmitter2) {
        this.firebaseAdminService = firebaseAdminService;
        this.notificaçãoService = notificaçãoService;
        this.eventEmitter2 = eventEmitter2;
    }
    get firestore() {
        return this.firebaseAdminService.getFirebase();
    }
    sanitizeCurso(snap) {
        const data = snap.data();
        const { ownerUid, deleted, ...publicData } = data;
        return {
            id: snap.id,
            materia: 'Materia'.includes(snap.ref.path)
                ? snap.ref.parent.parent?.id || 'Geral'
                : 'Geral',
            ...publicData
        };
    }
    getComentariosCollection(courseId, aulaId) {
        if (aulaId) {
            return this.firestore.collection(this.cursosCollection).doc(courseId).
                collection(this.aulasSubCollection).doc(aulaId).collection(this.comentariosSubCollection);
        }
        else {
            return this.firestore.collection(this.cursosCollection).doc(courseId).collection(this.comentariosSubCollection);
        }
    }
    getAvaliacoesCollection(courseId, aulaId) {
        if (aulaId) {
            return this.firestore.collection(this.cursosCollection).doc(courseId).
                collection(this.aulasSubCollection).doc(aulaId).collection(this.avaliacaoSubColletction);
        }
        else {
            return this.firestore.collection(this.cursosCollection).doc(courseId).collection(this.avaliacaoSubColletction);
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
        const { Materia, ...courseData } = data;
        await this.firestore
            .collection(this.materiasCollection)
            .doc(Materia)
            .set({ nome: Materia, createdAt: new Date() }, { merge: true });
        const payload = {
            ...courseData,
            ownerUid,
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
        const docRef = await this.firestore
            .collection(this.materiasCollection)
            .doc(Materia)
            .collection(this.cursosCollection)
            .add(payload);
        await docRef.update({ id: docRef.id });
        this.logger.log(`Curso criado ${docRef.id} em ${Materia} por ${ownerUid}`);
        const snap = await docRef.get();
        return this.sanitizeCurso(snap);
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
        const snapshot = await this.firestore.collectionGroup('Cursos').get();
        const docAlvo = snapshot.docs.find(d => d.id === courseId);
        if (!docAlvo) {
            this.logger.error(`❌ ERRO: ID ${courseId} não existe!`);
            this.logger.log(`📜 IDs disponíveis: ${snapshot.docs.map(d => d.id).join(', ')}`);
            throw new common_1.NotAcceptableException('Curso não encontrado (ID incorreto)');
        }
        const dados = docAlvo.data();
        this.logger.log(`✅ ID achado! Owner: ${dados.ownerUid} | Deleted: ${dados.deleted}`);
        if (dados.deleted) {
            throw new common_1.NotAcceptableException('ERRO: Curso JÁ está arquivado/deletado!');
        }
        if (role !== 'ADMIN' && dados.ownerUid !== instrutorUid) {
            this.logger.error(`⛔ PERMISSÃO: Token(${instrutorUid}) ≠ Banco(${dados.ownerUid})`);
            throw new common_1.NotAcceptableException('ERRO: Curso não pertence a este usuário!');
        }
        const rootArquivado = this.firestore.collection(this.arquivadosCollection).doc(courseId);
        const batch = this.firestore.batch();
        batch.set(rootArquivado.collection('Cursos').doc(courseId), dados, { merge: true });
        const aulasSnap = await docAlvo.ref.collection(this.aulasSubCollection).get();
        for (const aula of aulasSnap.docs) {
            batch.set(rootArquivado.collection('Aulas').doc(aula.id), aula.data(), { merge: true });
            const ativSnap = await aula.ref.collection(this.atividadeSubCollection).get();
            ativSnap.docs.forEach(at => {
                batch.set(rootArquivado.collection('Aulas').doc(aula.id).collection(this.atividadeSubCollection).doc(at.id), at.data(), { merge: true });
            });
        }
        const provasSnap = await docAlvo.ref.collection(this.provasSubCollection).get();
        for (const prova of provasSnap.docs) {
            batch.set(rootArquivado.collection('Provas').doc(prova.id), prova.data(), { merge: true });
        }
        await batch.commit();
        await docAlvo.ref.update({
            deleted: true,
            deletedAt: new Date(),
            published: false
        });
        return { sucesso: true, message: 'Curso arquivado com sucesso' };
    }
    async deletaCourses(id, ownerUid, role) {
        this.logger.log(`🗑️ DELETE: ${id}`);
        const snapshot = await this.firestore.collectionGroup('Cursos').get();
        const doc = snapshot.docs.find(d => d.id === id &&
            d.data().ownerUid === ownerUid &&
            d.data().deleted);
        if (!doc)
            throw new common_1.NotAcceptableException('Curso não encontrado ou não arquivado');
        await doc.ref.delete();
        return { sucesso: true, message: 'Curso deletado' };
    }
    async reativaCourse(courseId, ownerUid, role) {
        this.logger.log(`♻️ REATIVAR: ID=${courseId}`);
        const arquivadoRootRef = this.firestore.collection(this.arquivadosCollection).doc(courseId);
        const cursoRef = arquivadoRootRef.collection('Cursos').doc(courseId);
        const cursoSnap = await cursoRef.get();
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
            batch.set(destinoRef.collection(this.aulasSubCollection).doc(aula.id), aula.data());
            const ativSnap = await aula.ref.collection(this.atividadeSubCollection).get();
            ativSnap.docs.forEach(at => {
                batch.set(destinoRef.collection(this.aulasSubCollection).doc(aula.id)
                    .collection(this.atividadeSubCollection).doc(at.id), at.data());
            });
        }
        const provasSnap = await arquivadoRootRef.collection('Provas').get();
        for (const prova of provasSnap.docs) {
            batch.set(destinoRef.collection(this.provasSubCollection).doc(prova.id), prova.data());
            const qSnap = await prova.ref.collection(this.questaoProvasSubCollection).get();
            qSnap.docs.forEach(q => {
                batch.set(destinoRef.collection(this.provasSubCollection).doc(prova.id)
                    .collection(this.questaoProvasSubCollection).doc(q.id), q.data());
            });
        }
        await batch.commit();
        await this.deletaCursoArquivado(courseId, ownerUid, role);
        return { sucesso: true, message: 'Curso reativado com sucesso!' };
    }
    async deletaCursoArquivado(courseId, ownerUid, role) {
        this.logger.log(` DELETE ARQUIVADO: ID=${courseId}`);
        const arquivadoRootRef = this.firestore.collection(this.arquivadosCollection).doc(courseId);
        const cursoRef = arquivadoRootRef.collection('Cursos').doc(courseId);
        const cursoSnap = await cursoRef.get();
        if (!cursoSnap.exists) {
            throw new common_1.NotAcceptableException('Curso não encontrado nos arquivados');
        }
        const dados = cursoSnap.data();
        if (role !== 'ADMIN' && dados?.ownerUid !== ownerUid) {
            throw new common_1.NotAcceptableException('Sem permissão para deletar este arquivo');
        }
        const aulasSnap = await arquivadoRootRef.collection('Aulas').get();
        for (const aula of aulasSnap.docs) {
            const ativSnap = await aula.ref.collection(this.atividadeSubCollection).get();
            await Promise.all(ativSnap.docs.map(d => d.ref.delete()));
            await aula.ref.delete();
        }
        const provasSnap = await arquivadoRootRef.collection('Provas').get();
        for (const prova of provasSnap.docs) {
            const qSnap = await prova.ref.collection(this.questaoProvasSubCollection).get();
            await Promise.all(qSnap.docs.map(d => d.ref.delete()));
            await prova.ref.delete();
        }
        await cursoRef.delete();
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
        return snapshot.docs.map(doc => this.sanitizeCurso(doc));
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
        const allCoursesSnap = await this.firestore.collectionGroup('Cursos').get();
        const courseDoc = allCoursesSnap.docs.find(doc => doc.id === courseId);
        if (!courseDoc) {
            throw new common_1.NotAcceptableException('Curso não encontrado');
        }
        const courseData = courseDoc.data();
        if (courseData.deleted) {
            throw new common_1.NotAcceptableException('Este curso não está disponível para matrículas');
        }
        const courseTitle = courseData.titulo ?? courseData.nome ?? courseData.title;
        const instrutorUid = courseData.ownerUid;
        const aluno = await this.firebaseAdminService.getUserByUid(userUid);
        const instrutor = await this.firebaseAdminService.getUserByUid(instrutorUid);
        const aulasSnap = await courseDoc.ref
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
            deleted: false,
            createdAt: new Date(),
        };
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        const docRef = await this.firestore
            .collection(this.matriculasCollection)
            .add(payload);
        try {
            const tokenSnap = await this.firestore
                .collection('UserNotificationTokens')
                .doc(userUid)
                .get();
            const token = tokenSnap.data()?.token;
            if (token) {
                await this.notificaçãoService.sendToToken(token, {
                    title: 'Matrícula confirmada',
                    body: `Você foi matriculado no curso ${courseTitle}`,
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
            .where('courseId', '==', courseId)
            .where('deleted', '!=', true)
            .limit(1)
            .get();
        if (matriculaSnap.empty) {
            throw new common_1.NotAcceptableException('Você não está matriculado neste curso');
        }
        const matriculaData = matriculaSnap.docs[0].data();
        const allCoursesSnap = await this.firestore.collectionGroup('Cursos').get();
        const courseDoc = allCoursesSnap.docs.find(doc => doc.id === courseId);
        if (!courseDoc) {
            throw new common_1.NotAcceptableException('Curso não encontrado');
        }
        const courseData = courseDoc.data();
        const aulasSnap = await courseDoc.ref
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
                titulo: courseData.title ?? courseData.nome ?? courseData.titulo,
                progresso: matriculaData.progressoCurso ?? 0,
                totalAulas: matriculaData.totalAulas ?? aulas.length,
                aulasConcluidas: matriculaData.aulasConcluidas ?? 0,
                notaFinalCurso: matriculaData.notaFinalCurso ?? null,
            },
            aulas,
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
        const aulasRef = courseRef.collection(this.aulasSubCollection);
        const payload = { ...data, createdAt: new Date() };
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        const docRef = await aulasRef.add(payload);
        await docRef.update({ id: docRef.id });
        const snap = await docRef.get();
        return { id: docRef.id, ...snap.data() };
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
            this.eventEmitter2.emit('aula.concluida', { userUid, courseId });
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
        const provaIn = await this.firestore.collectionGroup('Cursos').where('id', '==', courseId.trim()).limit(1).get();
        if (provaIn.empty) {
            throw new common_1.NotAcceptableException('Curso não encontrado');
        }
        const provaDoc = provaIn.docs[0];
        const provaData = provaDoc.data();
        if (provaData.ownerUid !== instrutorUid) {
            throw new common_1.NotAcceptableException('Permissão negada.Apenas o instrutor dono do curso pode cria provas.');
        }
        const payload = {
            ...data,
            courseId: courseId,
            createdAt: new Date(),
            updatedAt: new Date(),
            deleted: false,
            questoesCount: 0
        };
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        const provaRef = await provaDoc.ref.collection(this.provasSubCollection).add(payload);
        await provaRef.update({ id: provaRef.id });
        return {
            id: provaRef.id,
            ...payload,
            messagem: 'Prova criada com sucesso'
        };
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
    async getAllMaterias() {
        const snapshot = await this.firestore
            .collection(this.materiasCollection)
            .get();
        if (snapshot.empty)
            return [];
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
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
        return snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));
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
        const matriculasSnap = await this.firestore.collection(this.matriculasCollection).where('userUid', '==', userUid).
            where('courseId', '==', data.courseId).where('deleted', '!=', true).limit(1).get();
        if (matriculasSnap.empty) {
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
        const comentariosRef = this.getComentariosCollection(courseId, aulaId);
        const snap = await comentariosRef.where('deleted', '==', false).orderBy('createdAt', 'desc').
            limit(limit).get();
        return snap.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }
    async editarComentario(courseId, aulaId, comentarioId, userUid, data) {
        const comentariosRef = this.getComentariosCollection(courseId, aulaId || undefined);
        const docRef = comentariosRef.doc(comentarioId);
        const doc = await docRef.get();
        if (!doc.exists)
            throw new common_1.NotAcceptableException('Comentários não encontrado');
        if (doc.data()?.userUid !== userUid) {
            throw new common_1.NotAcceptableException('Sem permissão');
        }
        await docRef.update({
            ...data,
            updatedAt: new Date(),
            isEdited: true
        });
        return { id: comentarioId, ...data };
    }
    async deletaComentario(courseId, aulaId, comentarioId, userUid, role) {
        const comentariosRef = this.getComentariosCollection(courseId, aulaId || undefined);
        const docRef = comentariosRef.doc(comentarioId);
        const doc = await docRef.get();
        if (!doc.exists)
            throw new common_1.NotAcceptableException('Comentários não encontrado');
        if (doc.data()?.userUid !== userUid) {
            throw new common_1.NotAcceptableException('Sem permissão');
        }
        await docRef.update({
            deleted: true, deletedAt: new Date()
        });
        return { sucesso: true };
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