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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoursesStudentController = void 0;
const common_1 = require("@nestjs/common");
const courses_service_1 = require("../courses.service");
const firestore_auth_guard_1 = require("../../auth/firestore-auth.guard");
const roles_guard_1 = require("../../auth/roles.guard");
const roles_decorator_1 = require("../../auth/roles.decorator");
const swagger_1 = require("@nestjs/swagger");
const comentarios_dto_1 = require("../dto/comentarios.dto");
const responde_atvidade_dto_1 = require("../dto/responde-atvidade.dto");
const responder_prova_dto_1 = require("../dto/responder-prova.dto");
const Aulas_completas_guard_1 = require("../gurards/Aulas-completas.guard");
const prova_liberada_guard_1 = require("../gurards/prova-liberada.guard");
let CoursesStudentController = class CoursesStudentController {
    coursesService;
    constructor(coursesService) {
        this.coursesService = coursesService;
    }
    async getMyCourses(req) {
        return this.coursesService.getCoursesByuser(req.user.uid);
    }
    async matricular(req, courseId) {
        return this.coursesService.matricularAluno(req.user.uid, courseId);
    }
    async getAulas(req, courseId) {
        return this.coursesService.getCourseAulasForUser(req.user.uid, courseId);
    }
    async getAtividades(req, courseId, aulaId) {
        return this.coursesService.getAtividadesDaAula(req.user.uid, req.user.role, courseId, aulaId);
    }
    async responderAtividade(req, courseId, aulaId, atividadeId, body) {
        return this.coursesService.responderAtividade(req.user.uid, courseId, aulaId, atividadeId, body);
    }
    async concluirAula(req, courseId, aulaId) {
        return this.coursesService.concluirAula(req.user.uid, courseId, aulaId);
    }
    async criaComentario(req, body) {
        return this.coursesService.criaComentario(req.user.uid, body);
    }
    async getComentariosCurso(courseId, limit) {
        return this.coursesService.getComentarios(courseId, undefined, limit);
    }
    async getComentariosAula(courseId, aulaId, limit) {
        return this.coursesService.getComentarios(courseId, aulaId, limit);
    }
    async editarComentario(req, courseId, comentariosId, body, aulaId) {
        return this.coursesService.editarComentario(courseId, aulaId ?? null, comentariosId, req.user.uid, body);
    }
    async deletaComentario(req, courseId, comentariosId, aulaId) {
        return this.coursesService.deletaComentario(courseId, aulaId ?? null, comentariosId, req.user.uid, req.user.role);
    }
    async getProvaParaAluno(req, courseId, provaId) {
        return this.coursesService.getProvaParaAluno(req.user.uid, courseId, provaId);
    }
    async responderProva(req, courseId, provaId, body) {
        return this.coursesService.responderProva(req.user.uid, courseId, provaId, body);
    }
    async getMeuBoletim(req) {
        return this.coursesService.getBoletimDoAluno(req.user.uid);
    }
};
exports.CoursesStudentController = CoursesStudentController;
__decorate([
    (0, common_1.Get)('Meus'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CoursesStudentController.prototype, "getMyCourses", null);
__decorate([
    (0, common_1.Post)(':courseId/matricular'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesStudentController.prototype, "matricular", null);
__decorate([
    (0, common_1.Get)(':courseId/aulas'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesStudentController.prototype, "getAulas", null);
__decorate([
    (0, common_1.Get)(':courseId/aulas/:aulaId/atividades'),
    (0, common_1.UseGuards)(firestore_auth_guard_1.FirebaseAuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CoursesStudentController.prototype, "getAtividades", null);
__decorate([
    (0, common_1.Post)(':courseId/aulas/:aulaId/atividade/:atividadeId/responder'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __param(3, (0, common_1.Param)('atividadeId')),
    __param(4, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, responde_atvidade_dto_1.ResponderAtividadeDto]),
    __metadata("design:returntype", Promise)
], CoursesStudentController.prototype, "responderAtividade", null);
__decorate([
    (0, common_1.Post)(':courseId/aulas/:aulaId/concluir'),
    (0, roles_decorator_1.roles)('Estudante'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CoursesStudentController.prototype, "concluirAula", null);
__decorate([
    (0, common_1.Post)('comentarios'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, comentarios_dto_1.CreateComentarioDto]),
    __metadata("design:returntype", Promise)
], CoursesStudentController.prototype, "criaComentario", null);
__decorate([
    (0, common_1.Get)(':courseId/comentarios'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], CoursesStudentController.prototype, "getComentariosCurso", null);
__decorate([
    (0, common_1.Get)(':courseId/aula/:aulaId/comentarios'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Param)('aulaId')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number]),
    __metadata("design:returntype", Promise)
], CoursesStudentController.prototype, "getComentariosAula", null);
__decorate([
    (0, common_1.Patch)(':courseId/comentarios/:comentariosId'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    (0, swagger_1.ApiQuery)({ name: 'aulaId', required: false, description: 'ID da aula(opcional se for curso)' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('comentariosId')),
    __param(3, (0, common_1.Body)()),
    __param(4, (0, common_1.Query)('aulaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, comentarios_dto_1.UpdateComentarioDto, String]),
    __metadata("design:returntype", Promise)
], CoursesStudentController.prototype, "editarComentario", null);
__decorate([
    (0, common_1.Delete)(':courseId/comentarios/:comentariosId'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    (0, swagger_1.ApiQuery)({ name: 'aulaId', required: false, description: 'ID da aula(opcional se for curso' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('comentariosId')),
    __param(3, (0, common_1.Query)('aulaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], CoursesStudentController.prototype, "deletaComentario", null);
__decorate([
    (0, common_1.Get)(':courseId/provas/:provaId'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('provaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CoursesStudentController.prototype, "getProvaParaAluno", null);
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
], CoursesStudentController.prototype, "responderProva", null);
__decorate([
    (0, common_1.Get)('Meus/boletim'),
    (0, roles_decorator_1.roles)('Estudante', 'Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CoursesStudentController.prototype, "getMeuBoletim", null);
exports.CoursesStudentController = CoursesStudentController = __decorate([
    (0, swagger_1.ApiTags)('Cursos - Área do Aluno'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(firestore_auth_guard_1.FirebaseAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('cursos'),
    __metadata("design:paramtypes", [courses_service_1.CoursesService])
], CoursesStudentController);
//# sourceMappingURL=acesso_Aluno.controller.js.map