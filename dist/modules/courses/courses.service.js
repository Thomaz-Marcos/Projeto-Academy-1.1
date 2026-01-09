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
            return this.firestore.collection(this.FeedbacksCollection).doc(courseId).
                collection(this.aulasSubCollection).doc(aulaId).collection(this.comentariosSubCollection);
        }
        else {
            return this.firestore.collection(this.FeedbacksCollection).doc(courseId).collection(this.comentariosSubCollection);
        }
    }
    getAvaliacoesCollection(courseId, aulaId) {
        if (aulaId) {
            return this.firestore.collection(this.FeedbacksCollection).doc(courseId).
                collection(this.aulasSubCollection).doc(aulaId).collection(this.avaliacaoSubColletction);
        }
        else {
            return this.firestore.collection(this.FeedbacksCollection).doc(courseId).collection(this.avaliacaoSubColletction);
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
        const matriculasSnap = await this.firestore
            .collection(this.matriculasCollection)
            .where('userUid', '==', userUid)
            .where('deleted', '!=', true)
            .get();
        if (matriculasSnap.empty) {
            return [];
        }
        const courseIds = matriculasSnap.docs.map((doc) => doc.data().courseId);
        const uniqueIds = [...new Set(courseIds)];
        const coursesPromises = uniqueIds.map(async (cId) => {
            const query = await this.firestore.collectionGroup(this.cursosCollection)
                .where('id', '==', cId)
                .limit(1)
                .get();
            if (query.empty)
                return null;
            const doc = query.docs[0];
            const data = doc.data();
            return {
                id: doc.id,
                titulo: data.titulo,
                descricao: data.descricao,
                capa: data.capa,
            };
        });
        const coursesResults = await Promise.all(coursesPromises);
        return coursesResults.filter((c) => c !== null);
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
            .where('id', '==', courseId)
            .limit(1)
            .get();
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
        batch.set(rootArquivado.collection('Cursos').doc(courseId), dados, { merge: true });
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
    async getAlunosDoCurso(instrutorUid, courseId) {
        let courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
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
        if (!courseDoc || !courseDoc.exists) {
            throw new common_1.NotFoundException('Curso não encontrado');
        }
        const courseData = courseDoc.data ? courseDoc.data() : courseDoc;
        if (courseData.ownerUid !== instrutorUid && courseData.instrutorUid !== instrutorUid) {
            throw new common_1.ForbiddenException('Acesso negado: Você não é o instrutor deste curso.');
        }
        const snap = await this.firestore
            .collection(this.matriculasCollection)
            .where('courseId', '==', courseId)
            .where('deleted', '!=', true)
            .orderBy('userName')
            .get();
        const alunos = snap.docs.map((doc) => {
            const data = doc.data();
            return {
                id: doc.id,
                userUid: data.userUid,
                courseId: data.courseId,
                nome: data.userName || 'Aluno sem nome',
                email: data.userEmail || 'Email oculto',
                progresso: data.progressoCurso ?? 0,
                notaFinal: data.notaFinalCurso ?? '-'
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
    async matricularAluno(userUid, courseId) {
        const snap = await this.firestore
            .collection(this.matriculasCollection)
            .where('userUid', '==', userUid)
            .where('courseId', '==', courseId)
            .limit(1)
            .get();
        if (!snap.empty) {
            const existingData = snap.docs[0].data();
            if (existingData.deleted) {
                throw new common_1.ConflictException('Você já teve uma matrícula neste curso. Entre em contato com o suporte para reativar.');
            }
            return { sucesso: false, message: 'Usuário já está matriculado neste curso' };
        }
        const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
            .where('id', '==', courseId)
            .limit(1)
            .get();
        if (courseQuery.empty) {
            throw new common_1.NotFoundException('Curso não encontrado');
        }
        const courseDoc = courseQuery.docs[0];
        const courseData = courseDoc.data();
        if (courseData.deleted) {
            throw new common_1.NotAcceptableException('Este curso não está disponível para novas matrículas');
        }
        const aluno = await this.firebaseAdminService.getUserByUid(userUid);
        const instrutorUid = courseData.ownerUid || courseData.instrutorUid;
        let instrutorName = 'Instrutor do Curso';
        if (instrutorUid) {
            try {
                const instrutor = await this.firebaseAdminService.getUserByUid(instrutorUid);
                instrutorName = instrutor.displayName || instrutor.email || 'Instrutor';
            }
            catch (e) {
                this.logger.warn(`Instrutor ${instrutorUid} não encontrado no Auth.`);
            }
        }
        const payload = {
            userUid,
            userName: aluno.displayName || aluno.email,
            instrutorUid,
            instrutorName,
            courseId,
            courseTitle: courseData.titulo || courseData.nome || courseData.title,
            totalAulas: courseData.totalAulas || 0,
            aulasConcluidas: 0,
            progressoCurso: 0,
            notaFinalCurso: null,
            notaAtividades: 0,
            notaProvas: 0,
            status: 'ATIVO',
            deleted: false,
            createdAt: new Date(),
        };
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        const docRef = await this.firestore.collection(this.matriculasCollection).add(payload);
        try {
            const tokenSnap = await this.firestore
                .collection('UserNotificationTokens')
                .doc(userUid)
                .get();
            const tokenData = tokenSnap.data();
            const token = tokenData?.token;
            if (token) {
                await this.notificaçãoService.sendToToken(token, {
                    title: 'Matrícula Confirmada! 🎓',
                    body: `Bem-vindo ao curso ${payload.courseTitle}. Bons estudos!`,
                    data: { courseId, type: 'matricula_nova' }
                });
            }
        }
        catch (e) {
            this.logger.warn('Falha ao enviar notificação de matrícula', e);
        }
        return {
            sucesso: true,
            id: docRef.id,
            message: 'Matrícula realizada com sucesso',
            ...payload
        };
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
            const totalAulas = data.totalAulas ?? 1;
            const novasConcluidasIds = [...aulasConcluidasIds, aulaId];
            const aulasConcluidas = novasConcluidasIds.length;
            const progressoCurso = Math.min(100, Math.round((aulasConcluidas / totalAulas) * 100));
            transaction.update(docRef, {
                aulasConcluidasIds: novasConcluidasIds,
                aulasConcluidas,
                progressoCurso,
                updatedAt: new Date()
            });
            const progressoRef = docRef.collection('ProgressoAulas').doc(aulaId);
            transaction.set(progressoRef, {
                concluido: true,
                concluidoEm: new Date(),
                aulaId: aulaId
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
            const tokenData = tokenSnap.data();
            const token = tokenData?.token;
            if (token) {
                await this.notificaçãoService.sendToToken(token, {
                    title: 'Aula Concluída! ✅',
                    body: 'Parabéns, você completou mais uma etapa.',
                    data: { courseId, aulaId, type: 'aula_concluida' },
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
        const ativiRef = aulaRef.collection(this.atividadeSubCollection);
        const payload = { ...data, createdAt: new Date() };
        const docRef = await ativiRef.add(payload);
        return { id: docRef.id, ...payload };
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
        const matriculaSnap = await this.firestore
            .collection(this.matriculasCollection)
            .where('userUid', '==', userUid)
            .where('courseId', '==', courseId).where('deleted', '!=', true)
            .limit(1)
            .get();
        const isAluno = !matriculaSnap.empty;
        if (!isAluno && role !== 'ADMIN' && role != 'Instrutor') {
            throw new common_1.NotAcceptableException('Você não está matriculado neste curso');
        }
        const aulaRef = await this.firestore.collectionGroup('Cursos').where('id', '==', courseId.trim()).limit(1).get();
        if (aulaRef.empty)
            throw new common_1.NotAcceptableException('Curso não encotrado');
        const cursoDoc = aulaRef.docs[0];
        const cursoData = cursoDoc.data();
        const ownerUid = cursoData.ownerUid;
        const aulaRed = cursoDoc.ref.collection(this.aulasSubCollection).doc(aulaId);
        const aulaDoc = await aulaRed.get();
        if (!aulaDoc.exists) {
            throw new common_1.NotAcceptableException('Aula não encontrada');
        }
        const atividadeSnap = await aulaRed.collection(this.atividadeSubCollection)
            .orderBy('ordem').get();
        const atividades = atividadeSnap.docs.map((doc) => {
            const data = doc.data();
            const verResponda = (userUid === ownerUid) || (role === 'ADMIN');
            if (!verResponda) {
                delete data.respostaCorreta;
            }
            return {
                id: doc.id,
                ...data,
            };
        });
        return {
            aula: {
                id: aulaId,
                ...aulaDoc.data(),
            },
            atividades
        };
    }
    async responderAtividade(userUid, courseId, aulaId, atividadeId, data) {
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
        const matriculaRef = matriculaSnap.docs[0].ref;
        const matriculaData = matriculaSnap.docs[0].data();
        const respostaAnteriorSnap = await this.firestore
            .collection(this.respostasAtividadesCollection)
            .where('userUid', '==', userUid)
            .where('atividadeId', '==', atividadeId)
            .limit(1)
            .get();
        if (!respostaAnteriorSnap.empty) {
            throw new common_1.ConflictException('Você já realizou esta atividade. Solicite ao instrutor uma nova tentativa.');
        }
        const courseQuery = await this.firestore.collectionGroup('Cursos')
            .where('id', '==', courseId)
            .limit(1)
            .get();
        if (courseQuery.empty) {
            throw new common_1.NotFoundException('Curso não encontrado');
        }
        const courseDoc = courseQuery.docs[0];
        const atividadeRef = courseDoc.ref
            .collection(this.aulasSubCollection).doc(aulaId)
            .collection(this.atividadeSubCollection).doc(atividadeId);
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
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
        const respRef = await this.firestore
            .collection(this.respostasAtividadesCollection)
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
        const matriculasSnap = await this.firestore
            .collection(this.matriculasCollection)
            .where('userUid', '==', userUid)
            .where('courseId', '==', courseId)
            .where('deleted', '!=', true)
            .limit(1)
            .get();
        if (matriculasSnap.empty) {
            throw new common_1.NotAcceptableException('Você não está matriculado neste curso');
        }
        const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
            .where('id', '==', courseId)
            .limit(1)
            .get();
        if (courseQuery.empty) {
            throw new common_1.NotFoundException('Curso não encontrado');
        }
        const courseDoc = courseQuery.docs[0];
        const provaRef = courseDoc.ref.collection(this.provasSubCollection).doc(provaId);
        const provaDoc = await provaRef.get();
        if (!provaDoc.exists) {
            throw new common_1.NotFoundException('Prova não encontrada');
        }
        const provaData = provaDoc.data();
        if (provaData.requisitoAulaId) {
            const progressoSnap = await this.firestore
                .collection('AndamentoAulas')
                .where('userUid', '==', userUid)
                .where('courseId', '==', courseId)
                .where('aulaId', '==', provaData.requisitoAulaId)
                .where('concluido', '==', true)
                .limit(1)
                .get();
            if (progressoSnap.empty) {
                throw new common_1.ForbiddenException('Você precisa concluir as aulas anteriores antes de iniciar esta prova.');
            }
        }
        const questoesSnap = await provaRef
            .collection(this.questaoProvasSubCollection)
            .get();
        const questoes = questoesSnap.docs.map((doc) => {
            const qData = doc.data();
            return {
                id: doc.id,
                enunciado: qData.enunciado,
                tipo: qData.tipo,
                opcoes: qData.opcoes,
            };
        });
        return {
            prova: {
                id: provaId,
                titulo: provaData.titulo,
                descricao: provaData.descricao,
                duracaoMinutos: provaData.duracaoMinutos,
                requisitoAulaId: provaData.requisitoAulaId
            },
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
        let query = this.firestore.collectionGroup('Comentarios')
            .where('courseId', '==', courseId)
            .where('deleted', '!=', true);
        if (aulaId) {
            query = query.where('aulaId', '==', aulaId);
        }
        const snapshot = await query
            .orderBy('createdAt', 'desc')
            .limit(limit)
            .get();
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt
            };
        });
    }
    async getComentariosAula(courseId, aulaId, limit = 20) {
        let query = this.firestore.collectionGroup('Comentarios')
            .where('courseId', '==', courseId)
            .where('deleted', '!=', true);
        if (aulaId) {
            query = query.where('aulaId', '==', aulaId);
        }
        const snapshot = await query
            .orderBy('createdAt', 'desc')
            .limit(limit)
            .get();
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt
            };
        });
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