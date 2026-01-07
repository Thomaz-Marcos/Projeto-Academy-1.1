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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var CoursesController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoursesController = void 0;
const common_1 = require("@nestjs/common");
const courses_service_1 = require("./courses.service");
const firestore_auth_guard_1 = require("../auth/firestore-auth.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
const create_courses_dto_1 = require("./dto/create-courses.dto");
const update_courses_dto_1 = require("./dto/update-courses.dto");
const roles_guard_1 = require("../auth/roles.guard");
const createaulas_1 = require("./dto/createaulas");
const update_aulas_dto_1 = require("./dto/update-aulas.dto");
const create_atividade_dto_1 = require("./dto/create-atividade.dto");
const responde_atvidade_dto_1 = require("./dto/responde-atvidade.dto");
const prova_dto_1 = require("./dto/prova.dto");
const responder_prova_dto_1 = require("./dto/responder-prova.dto");
const Aulas_completas_guard_1 = require("./gurards/Aulas-completas.guard");
const prova_liberada_guard_1 = require("./gurards/prova-liberada.guard");
const swagger_1 = require("@nestjs/swagger");
const public_decorator_1 = require("../auth/public.decorator");
const comentarios_dto_1 = require("./dto/comentarios.dto");
let CoursesController = CoursesController_1 = class CoursesController {
    coursesService;
    Logger;
    constructor(coursesService) {
        this.coursesService = coursesService;
        this.Logger = new common_1.Logger(CoursesController_1.name);
    }
    async getCursosDisponiveis() {
        return await this.coursesService.getAllPublished();
    }
    async getMyCourses(req) {
        const user = req.user;
        return this.coursesService.getCoursesByuser(user.uid);
    }
    async create(req, body) {
        const user = req.user;
        return this.coursesService.createCourses(user.uid, body);
    }
    async update(req, id, body) {
        const user = req.user;
        return this.coursesService.updateCourses(id, user.uid, body, user.role);
    }
    async remove(req, id) {
        const user = req.user;
        return this.coursesService.deletaCourses(id, user.uid, user.role);
    }
    async arquivaCourse(req, id) {
        const user = req.user;
        return this.coursesService.arquivaCourses(user.uid, id, user.role);
    }
    async reativaCourse(req, id) {
        const user = req.user;
        return this.coursesService.reativaCourse(id, user.uid, user.role);
    }
    async matricular(req, courseId) {
        const user = req.user;
        return this.coursesService.matriculasUserCourse(user.uid, courseId);
    }
    async getAulas(req, courseId) {
        const user = req.user;
        return this.coursesService.getCourseAulasForUser(user.uid, courseId);
    }
    async getAlunos(req, courseId) {
        const user = req.user;
        return this.coursesService.getAlunosDoCurso(user.uid, courseId);
    }
    async arquivaAluno(req, courseId, alunoUidParam, alunoUidBody) {
        const user = req.user;
        const alunoUid = alunoUidBody || alunoUidParam;
        return this.coursesService.arquivaAlunoDoCurso(user.uid, courseId, alunoUid);
    }
    async reativaAluno(req, courseId, alunoUid) {
        const user = req.user;
        return this.coursesService.reativaAlunoDoCurso(user.uid, courseId, alunoUid);
    }
    async romoverAluno(req, courseId, alunoUid) {
        const user = req.user;
        return this.coursesService.deletaAlunoDoCurso(user.uid, courseId, alunoUid);
    }
    async createAula(req, courseId, body) {
        const user = req.user;
        return this.coursesService.createAulas(user.uid, courseId, body);
    }
    async concluirAula(req, courseId, aulaId) {
        const userUid = req.user.uid;
        return this.coursesService.concluirAula(userUid, courseId, aulaId);
    }
    async updateAula(req, courseId, aulaId, body) {
        const user = req.user;
        return this.coursesService.updateAula(user.uid, courseId, aulaId, body);
    }
    async deleteAula(req, courseId, aulaId, body) {
        const user = req.user;
        return this.coursesService.deletaAula(user.uid, courseId, aulaId, body);
    }
    async createAtividade(req, courseId, aulaId, body) {
        const user = req.user;
        return this.coursesService.createAtividade(user.uid, courseId, aulaId, body);
    }
    async updateAtividade(req, courseId, aulaId, atividadeId, body) {
        const user = req.user;
        return this.coursesService.updateAtividade(user.uid, courseId, aulaId, atividadeId, body);
    }
    async deleleAtividade(req, courseId, aulaId, atividadeId) {
        const user = req.user;
        return this.coursesService.deleteAtividade(user.uid, courseId, aulaId, atividadeId);
    }
    async getAtividade(req, courseId, aulaId) {
        const user = req.user;
        return this.coursesService.getAtividadesDaAula(user.uid, courseId, aulaId);
    }
    async responderAtividade(req, courseId, aulaId, atividadeId, body) {
        const user = req.user;
        return this.coursesService.responderAtividade(user.uid, courseId, aulaId, atividadeId, body);
    }
    async createProva(req, courseId, body) {
        const user = req.user;
        return this.coursesService.createProva(user.uid, courseId, body);
    }
    async createQuestaoProva(req, courseId, provaId, body) {
        const user = req.user;
        return this.coursesService.CreateQuestaoProva(user.uid, courseId, provaId, body);
    }
    async getProvasdoCursos(req, courseId) {
        const user = req.user;
        return this.coursesService.getProvasDoCurso(user.uid, courseId);
    }
    async getProvasArquivadasDoCurso(req, courseId) {
        const user = req.user;
        return this.coursesService.getProvasArquivadasDoCurso(user.uid, courseId);
    }
    async getTodasProvasDoCurso(req, courseId) {
        const user = req.user;
        return this.coursesService.getTodasProvasDoCurso(user.uid, courseId);
    }
    async getProvaParaAluno(req, courseId, provaId) {
        const user = req.user;
        return this.coursesService.getProvaParaAluno(user.uid, courseId, provaId);
    }
    async responderProva(req, courseId, provaId, body) {
        console.log('Controller responderProva =>', { courseId, provaId, body });
        const user = req.user;
        return this.coursesService.responderProva(user.uid, courseId, provaId, body);
    }
    async getProvaComGabarito(req, courseId, provaId) {
        const user = req.user;
        return this.coursesService.getProvaComGabarito(user.uid, courseId, provaId);
    }
    async updateProva(req, courseId, provaId, body) {
        const user = req.user;
        return this.coursesService.updateProva(user.uid, courseId, provaId, body);
    }
    async deletaProva(req, courseId, provaId) {
        const user = req.user;
        return this.coursesService.deleteProva(user.uid, courseId, provaId);
    }
    async getMeuBoletim(req) {
        const user = req.user;
        return this.coursesService.getBoletimDoAluno(user.uid);
    }
    async getRankingCurso(req, courseId) {
        const user = req.user;
        return this.coursesService.getRankingDoCurso(user.uid, courseId);
    }
    async getBoletimDetalhadoAlunoCurso(req, courseId, userId) {
        const user = req.user;
        if (user.role === 'Estudante' && user.uid !== userId) {
            throw new common_1.NotAcceptableException('Você só pode ver o seu próprio boletim');
        }
        return this.coursesService.getBoletimDetalhadoAlunoCurso(userId, courseId);
    }
    async getmaterias() {
        return this.coursesService.getAllMaterias();
    }
    async getCursosPorMateria(materia) {
        return this.coursesService.getCoursesByMateria(materia);
    }
    async criaComentario(req, body) {
        const user = req.user;
        return this.coursesService.criaComentario(user.uid, body);
    }
    async getComentariosCurso(courseId, limit) {
        return this.coursesService.getComentarios(courseId, undefined, limit);
    }
    async getComentariosAula(courseId, aulaId, limit) {
        return this.coursesService.getComentarios(courseId, aulaId, limit);
    }
    async editarComentarioCurso(req, courseId, comentarioId, body) {
        return this.coursesService.editarComentario(courseId, null, comentarioId, req.user.uid, body);
    }
    async editarComentarioAula(req, courseId, aulaId, comentarioId, body) {
        return this.coursesService.editarComentario(courseId, aulaId, comentarioId, req.user.uid, body);
    }
    async deltaComentarioCurso(req, courseId, comentarioId) {
        return this.coursesService.deletaComentario(courseId, null, comentarioId, req.user.uid, req.user.role);
    }
    async deletaComentarioAula(req, courseId, aulaId, comentarioId) {
        return this.coursesService.deletaComentario(courseId, aulaId, comentarioId, req.user.uid, req.user.role);
    }
};
exports.CoursesController = CoursesController;
__decorate([
    (0, common_1.Get)('Disponiveis'),
    (0, public_decorator_1.Public)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getCursosDisponiveis", null);
__decorate([
    (0, common_1.Get)('Meus'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getMyCourses", null);
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_courses_dto_1.createCoursesDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, update_courses_dto_1.UpdateCoursesDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "remove", null);
__decorate([
    (0, common_1.Patch)(':id/arquiva'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "arquivaCourse", null);
__decorate([
    (0, common_1.Patch)(':id/reativar'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "reativaCourse", null);
__decorate([
    (0, common_1.Post)(':id/matricular'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "matricular", null);
__decorate([
    (0, common_1.Get)(':id/aulas'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getAulas", null);
__decorate([
    (0, common_1.Get)(':id/alunos'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getAlunos", null);
__decorate([
    (0, common_1.Delete)(':id/alunos/:userId'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Param)('userId')),
    __param(3, (0, common_1.Body)('uid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "arquivaAluno", null);
__decorate([
    (0, common_1.Patch)(':id/alunos/:userId/reativar'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "reativaAluno", null);
__decorate([
    (0, common_1.Delete)(':id/alunos/:userId/definitivo'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "romoverAluno", null);
__decorate([
    (0, common_1.Post)(':id/aulas'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, createaulas_1.createAulasDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "createAula", null);
__decorate([
    (0, common_1.Post)(':courseId/aulas/:aulaId/concluir'),
    (0, roles_decorator_1.roles)('Estudante'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "concluirAula", null);
__decorate([
    (0, common_1.Patch)(':courseId/aulas/:aulaId'),
    (0, roles_decorator_1.roles)('Instrutor', "ADMIN"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, update_aulas_dto_1.updateAulaDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "updateAula", null);
__decorate([
    (0, common_1.Delete)(':courseId/aulas/:aulaId'),
    (0, roles_decorator_1.roles)('Instrutor', "ADMIN"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, update_aulas_dto_1.updateAulaDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "deleteAula", null);
__decorate([
    (0, common_1.Post)(':courseId/aulas/:aulaId/atividades'),
    (0, roles_decorator_1.roles)('Instrutor', "ADMIN"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, create_atividade_dto_1.CreateAtividadeDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "createAtividade", null);
__decorate([
    (0, common_1.Patch)(':courseId/aulas/:aulaId/atividades/:atividadeId'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __param(3, (0, common_1.Param)('atividadeId')),
    __param(4, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, create_atividade_dto_1.UpdateAtividadeDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "updateAtividade", null);
__decorate([
    (0, common_1.Delete)(':courseId/aulas/:aulaId/atividades/:atividadeId'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __param(3, (0, common_1.Param)('atividadeId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "deleleAtividade", null);
__decorate([
    (0, common_1.Get)(':courseId/aulas/:aulaId/atividades'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getAtividade", null);
__decorate([
    (0, common_1.Post)(':courseId/aulas/:aulaId/atividades/:atividadeId/responder'),
    (0, roles_decorator_1.roles)('Estudante'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __param(3, (0, common_1.Param)('atividadeId')),
    __param(4, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, responde_atvidade_dto_1.ResponderAtividadeDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "responderAtividade", null);
__decorate([
    (0, common_1.Post)(':courseId/provas'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, prova_dto_1.CreateProvaDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "createProva", null);
__decorate([
    (0, common_1.Post)(':courseId/provas/:provaId/questoes'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('provaId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, prova_dto_1.CreateQuestaoProvaDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "createQuestaoProva", null);
__decorate([
    (0, common_1.Get)(':courseId/provas'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getProvasdoCursos", null);
__decorate([
    (0, common_1.Get)(':courseId/provas/arquivadas'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getProvasArquivadasDoCurso", null);
__decorate([
    (0, common_1.Get)(':courseId/provas/todas'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getTodasProvasDoCurso", null);
__decorate([
    (0, common_1.Get)(':courseId/provas/:provaId'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('provaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getProvaParaAluno", null);
__decorate([
    (0, common_1.UseGuards)(Aulas_completas_guard_1.AulasCompletasGuard, prova_liberada_guard_1.ProvaLiberadaGuard),
    (0, common_1.Post)(':courseId/provas/:provaId/responder'),
    (0, roles_decorator_1.roles)('Estudante'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('provaId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, responder_prova_dto_1.ResponderProvaDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "responderProva", null);
__decorate([
    (0, common_1.Get)(':courseId/provas/:provaId/gabarito'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('provaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getProvaComGabarito", null);
__decorate([
    (0, common_1.Patch)(':courseId/provas/:provaId'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('provaId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, prova_dto_1.UpdateProvaDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "updateProva", null);
__decorate([
    (0, common_1.Delete)(':courseId/provas/:provaId'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('provaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "deletaProva", null);
__decorate([
    (0, common_1.Get)('Meus/boletim'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getMeuBoletim", null);
__decorate([
    (0, common_1.Get)(':courseId/relatorios/ranking'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getRankingCurso", null);
__decorate([
    (0, common_1.Get)(':courseId/alunos/:userId/boletim'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getBoletimDetalhadoAlunoCurso", null);
__decorate([
    (0, common_1.Get)('materias/todas'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getmaterias", null);
__decorate([
    (0, common_1.Get)('materias/:materia'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Param)('materia')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getCursosPorMateria", null);
__decorate([
    (0, common_1.Post)('comentarios'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, comentarios_dto_1.CreateComentarioDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "criaComentario", null);
__decorate([
    (0, common_1.Get)(':courseId/comentarios'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getComentariosCurso", null);
__decorate([
    (0, common_1.Get)(':courseId/aulas/:aulaId/comentatrios'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Param)('aulaId')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getComentariosAula", null);
__decorate([
    (0, common_1.Patch)(':courseId/comentarios/:id'),
    (0, roles_decorator_1.roles)('Estudante'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('id')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, comentarios_dto_1.UpdateComentarioDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "editarComentarioCurso", null);
__decorate([
    (0, common_1.Patch)(':courseId/aulas/:aulasId/comentarios/:id'),
    (0, roles_decorator_1.roles)('Estudante'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __param(3, (0, common_1.Param)('id')),
    __param(4, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, comentarios_dto_1.UpdateComentarioDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "editarComentarioAula", null);
__decorate([
    (0, common_1.Delete)(':courseId/comentarios/id'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "deltaComentarioCurso", null);
__decorate([
    (0, common_1.Delete)(':courseId/aulas/:aulasId/comentarios/:id'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __param(3, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "deletaComentarioAula", null);
exports.CoursesController = CoursesController = CoursesController_1 = __decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(firestore_auth_guard_1.FirebaseAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('cursos'),
    __metadata("design:paramtypes", [courses_service_1.CoursesService])
], CoursesController);
//# sourceMappingURL=courses.controller.js.map