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
var AdminService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const firebase_admin_service_1 = require("../firebase-admin/firebase-admin.service");
const courses_service_1 = require("../courses/courses.service");
let AdminService = AdminService_1 = class AdminService {
    firebaseAdmin;
    coursesService;
    logger = new common_1.Logger(AdminService_1.name);
    materiasCollection = 'Materia';
    constructor(firebaseAdmin, coursesService) {
        this.firebaseAdmin = firebaseAdmin;
        this.coursesService = coursesService;
    }
    get db() {
        return this.firebaseAdmin.getFirebase();
    }
    async moveMateria(nomeAtual, novoNome) {
        this.logger.log(`Admin solicitou renomeação: ${nomeAtual} -> ${novoNome}`);
        return this.coursesService.moveCurso(nomeAtual, novoNome);
    }
    async deletaCursoArquivado(courseId, ownerUid, role) {
        this.logger.log(`Admin Solicitou exclusão definitiva do curso: ${courseId} -> ${ownerUid}`);
        return this.coursesService.adminForceDeleteArquivado(courseId, ownerUid, role);
    }
    async deleteMateriaCompleta(materiaId, userRole) {
        if (userRole !== 'ADMIN') {
            throw new common_1.NotAcceptableException('Apenas Administradores podem executar esta ação.');
        }
        const materiaRef = this.db.collection(this.materiasCollection).doc(materiaId);
        const materiaSnap = await materiaRef.get();
        if (!materiaSnap.exists) {
            throw new common_1.NotFoundException(`Matéria '${materiaId}' não encontrada.`);
        }
        this.logger.warn(`Iniciando exclusão recursiva da matéria: ${materiaId}`);
        const cursosSnap = await materiaRef.collection('Cursos').get();
        const deletePromises = cursosSnap.docs.map(cursoDoc => this.deleteCursoRecursivo(cursoDoc.ref));
        await Promise.all(deletePromises);
        await materiaRef.delete();
        this.logger.log(`Matéria ${materiaId} excluída com sucesso.`);
        return { message: `Matéria '${materiaId}' e todo seu conteúdo foram excluídos.` };
    }
    async deleteCursoRecursivo(cursoRef) {
        const subCollections = ['Aulas', 'Provas', 'Atividades', 'Alunos', 'Certificados'];
        for (const subColName of subCollections) {
            const subSnap = await cursoRef.collection(subColName).get();
            if (!subSnap.empty) {
                const batch = this.db.batch();
                let count = 0;
                if (subColName === 'Aulas') {
                    for (const aulaDoc of subSnap.docs) {
                        await this.deleteSubCollection(aulaDoc.ref, 'Atividades');
                        batch.delete(aulaDoc.ref);
                        count++;
                    }
                }
                else {
                    subSnap.docs.forEach(doc => {
                        batch.delete(doc.ref);
                        count++;
                    });
                }
                if (count > 0)
                    await batch.commit();
            }
        }
        await cursoRef.delete();
    }
    async deleteSubCollection(parentRef, collectionName) {
        const snap = await parentRef.collection(collectionName).get();
        if (!snap.empty) {
            const batch = this.db.batch();
            snap.docs.forEach(doc => batch.delete(doc.ref));
            await batch.commit();
        }
    }
    async getDashboard() {
        const firestore = this.db;
        let snapshotAlunos;
        try {
            snapshotAlunos = await firestore.collectionGroup('alunos')
                .where('deleted', '==', false)
                .where('progressoCurso', '>=', 0)
                .select('progressoCurso')
                .get();
        }
        catch (e) {
            this.logger.error('❌ Erro Crítico ao buscar alunos: ' + e.message);
            snapshotAlunos = { empty: true, size: 0, forEach: () => { } };
        }
        const totalMatriculas = snapshotAlunos.size;
        const faixas = { f0: 0, f25: 0, f50: 0, f75: 0, f100: 0 };
        let retidosCount = 0;
        if (!snapshotAlunos.empty) {
            snapshotAlunos.forEach(doc => {
                const p = doc.data().progressoCurso ?? 0;
                if (p <= 25)
                    faixas.f0++;
                else if (p <= 50)
                    faixas.f25++;
                else if (p <= 75)
                    faixas.f50++;
                else if (p < 100)
                    faixas.f75++;
                else
                    faixas.f100++;
                if (p >= 50)
                    retidosCount++;
            });
        }
        const distribuicaoProgresso = {
            faixa0a25Snap: faixas.f0,
            faixa26a50Snap: faixas.f25,
            faixa51a75Snap: faixas.f50,
            faixa76a99Snap: faixas.f75,
            faixa100Snap: faixas.f100,
        };
        const retencaoMedia = totalMatriculas > 0 ? Math.round((retidosCount / totalMatriculas) * 100) : 0;
        let cursosPopulares = [];
        try {
            const snap = await firestore.collectionGroup('Cursos')
                .where('published', '==', true)
                .orderBy('matriculasCount', 'desc')
                .limit(5)
                .get();
            let cursosPopulares = snap.docs.map(doc => ({
                id: doc.id,
                title: doc.data().title,
                matriculasCount: doc.data().matriculasCount ?? 0,
                totalAulas: doc.data().totalAulas ?? 0,
            }));
        }
        catch (e) {
            this.logger.error('❌ Erro Cursos Populares: ' + e.message);
        }
        let totalExclusoes = 0;
        try {
            const snap = await firestore.collectionGroup('alunos')
                .where('deleted', '==', true)
                .orderBy('__name__')
                .count()
                .get();
            totalExclusoes = snap.data().count ?? 0;
        }
        catch (e) {
            this.logger.warn('Erro ao contar exclusões (Ignorado): ' + e.message);
        }
        return {
            totalMatriculas,
            cursosPopulares,
            retencaoMedia,
            distribuicaoProgresso,
            totalExclusoes,
            timestamp: new Date().toISOString(),
        };
    }
    async listaUsuario(maxResults = 1000, nextPageToken) {
        console.log('Service chamado com:', { maxResults, nextPageToken });
        try {
            const listaUserResult = await this.firebaseAdmin.getAuth().listUsers(maxResults, nextPageToken);
            const usuarios = listaUserResult.users.map(user => ({
                uid: user.uid,
                email: user.email,
                nome: user.displayName,
                foto: user.photoURL,
                cargo: user.customClaims?.role || 'Estudante',
                status: user.disabled ? 'Banido' : 'Ativo',
                UltimoLogin: user.metadata.lastSignInTime,
                dataCriacao: user.metadata.creationTime
            }));
            return {
                usuarios,
                proximaPagina: listaUserResult.pageToken
            };
        }
        catch (error) {
            this.logger.error('Erro ao listar usuários', error);
            throw new common_1.NotAcceptableException('Erro ao buscar lista de usuários.');
        }
    }
    async banirUsuario(uid, banir) {
        this.logger.log(`${banir ? 'Banindo' : 'Desbanindo'} usuário:${uid}`);
        try {
            const usuario = await this.firebaseAdmin.getUserByUid(uid);
            await this.firebaseAdmin.getAuth().updateUser(uid, {
                disabled: banir
            });
            if (banir) {
                await this.firebaseAdmin.revogarTokensRefresh(uid);
            }
            return {
                sucesso: true,
                uid,
                email: usuario.email,
                status: banir ? 'banido' : 'Ativo',
                mensagem: banir ? 'Usuário banido' : 'Usuário reativado'
            };
        }
        catch (error) {
            this.logger.error(`Erro ${banir ? 'banir' : 'desbanir'} ${uid}:`, error.message);
            throw new common_1.NotAcceptableException('Erro ao alterar status do usuário.');
        }
    }
    async promoverUsuario(uid, novoCargo) {
        this.logger.log(`Promovendo ${uid} → ${novoCargo}`);
        try {
            const usuario = await this.firebaseAdmin.getUserByUid(uid);
            await this.firebaseAdmin.setUserRole(uid, novoCargo);
            await this.firebaseAdmin.revogarTokensRefresh(uid);
            return {
                sucesso: true,
                uid,
                email: usuario.email,
                cargoAnterior: usuario.customClaims?.role || 'Estudante',
                cargoAtual: novoCargo,
                mensagem: `Promovido para ${novoCargo}! Faça login novamente.`
            };
        }
        catch (error) {
            this.logger.error(`Erro promover ${uid}:`, error.message);
            throw new common_1.NotAcceptableException('Erro ao promover usuário.');
        }
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = AdminService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_admin_service_1.FirebaseAdminService,
        courses_service_1.CoursesService])
], AdminService);
//# sourceMappingURL=admin.service.js.map