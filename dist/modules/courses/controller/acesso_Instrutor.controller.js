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
exports.CoursesInstructorController = void 0;
const common_1 = require("@nestjs/common");
const courses_service_1 = require("../courses.service");
const firestore_auth_guard_1 = require("../../auth/firestore-auth.guard");
const roles_guard_1 = require("../../auth/roles.guard");
const roles_decorator_1 = require("../../auth/roles.decorator");
const swagger_1 = require("@nestjs/swagger");
const create_courses_dto_1 = require("../dto/create-courses.dto");
const update_courses_dto_1 = require("../dto/update-courses.dto");
const createaulas_1 = require("../dto/createaulas");
const update_aulas_dto_1 = require("../dto/update-aulas.dto");
const prova_dto_1 = require("../dto/prova.dto");
const create_atividade_dto_1 = require("../dto/create-atividade.dto");
let CoursesInstructorController = class CoursesInstructorController {
    coursesService;
    constructor(coursesService) {
        this.coursesService = coursesService;
    }
    async create(req, body) {
        return this.coursesService.createCourses(req.user.uid, body);
    }
    async update(req, id, body) {
        return this.coursesService.updateCourses(id, req.user.uid, body, req.user.role);
    }
    async remove(req, id) {
        return this.coursesService.deletaCourses(id, req.user.uid, req.user.role);
    }
    async arquivaCourse(req, id) {
        return this.coursesService.arquivaCourses(req.user.uid, id, req.user.role);
    }
    async reativaCourse(req, id) {
        return this.coursesService.reativaCourse(id, req.user.uid, req.user.role);
    }
    async createAula(req, courseId, body) {
        return this.coursesService.createAulas(req.user.uid, req.user.role, courseId, body);
    }
    async deleteAula(req, courseId, aulaId) {
        return this.coursesService.deletaAula(req.user.uid, req.user.role, courseId, aulaId);
    }
    async updateAula(req, courseId, aulaId, body) {
        return this.coursesService.updateAula(courseId, aulaId, body, req.user.uid, req.user.role);
    }
    async createAtividade(req, courseId, aulaId, body) {
        return this.coursesService.createAtividade(req.user.uid, courseId, aulaId, body);
    }
    async UpdateAtividade(req, courseId, aulaId, atividadeId, body) {
        return this.coursesService.updateAtividade(req.user.uid, courseId, aulaId, atividadeId, body);
    }
    async deletaAtividade(req, courseId, aulaId, atividadeId) {
        return this.coursesService.deleteAtividade(req.user.uid, courseId, aulaId, atividadeId);
    }
    async createProva(req, courseId, body) {
        return this.coursesService.createProva(req.user.uid, courseId, body);
    }
    async createQuestaoProva(req, courseId, provaId, body) {
        return this.coursesService.CreateQuestaoProva(req.user.uid, courseId, provaId, body);
    }
    async getProvaComGabarito(req, courseId, provaId) {
        return this.coursesService.getProvaComGabarito(req.user.uid, courseId, provaId);
    }
    async getAlunos(req, courseId) {
        return this.coursesService.getAlunosDoCurso(req.user.uid, courseId);
    }
    async getMeusCursos(req) {
        return this.coursesService.cursosDoInstrutor(req.user.uid);
    }
};
exports.CoursesInstructorController = CoursesInstructorController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_courses_dto_1.createCoursesDto]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, update_courses_dto_1.UpdateCoursesDto]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "remove", null);
__decorate([
    (0, common_1.Patch)(':id/arquiva'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "arquivaCourse", null);
__decorate([
    (0, common_1.Patch)(':id/reativar'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "reativaCourse", null);
__decorate([
    (0, common_1.Post)(':id/aulas'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, createaulas_1.createAulasDto]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "createAula", null);
__decorate([
    (0, common_1.Delete)(':courseId/aulas/:aulaId'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "deleteAula", null);
__decorate([
    (0, common_1.Patch)(':courseId/aulas/:aulaId'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, update_aulas_dto_1.updateAulaDto]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "updateAula", null);
__decorate([
    (0, common_1.Post)(':courseId/aulas/:aulaId/atividades'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, create_atividade_dto_1.CreateAtividadeDto]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "createAtividade", null);
__decorate([
    (0, common_1.Patch)(':courseId/aulas/:aulaId/atividade/:atividadeId'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __param(3, (0, common_1.Param)('atividadeId')),
    __param(4, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, create_atividade_dto_1.UpdateAtividadeDto]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "UpdateAtividade", null);
__decorate([
    (0, common_1.Delete)(':courseId/aulas/:aulaId/atividade/:atividadeId'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('aulaId')),
    __param(3, (0, common_1.Param)('atividadeId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "deletaAtividade", null);
__decorate([
    (0, common_1.Post)(':courseId/provas'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, prova_dto_1.CreateProvaDto]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "createProva", null);
__decorate([
    (0, common_1.Post)(':courseId/provas/:provaId/questoes'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('provaId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, prova_dto_1.CreateQuestaoProvaDto]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "createQuestaoProva", null);
__decorate([
    (0, common_1.Get)(':courseId/provas/:provaId/gabarito'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('provaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "getProvaComGabarito", null);
__decorate([
    (0, common_1.Get)(':courseId/alunos'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "getAlunos", null);
__decorate([
    (0, common_1.Get)('Meus-cursos'),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CoursesInstructorController.prototype, "getMeusCursos", null);
exports.CoursesInstructorController = CoursesInstructorController = __decorate([
    (0, swagger_1.ApiTags)('Cursos - Instrutor/Admin'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(firestore_auth_guard_1.FirebaseAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.roles)('Instrutor', 'ADMIN'),
    (0, common_1.Controller)('instrutor/cursos'),
    __metadata("design:paramtypes", [courses_service_1.CoursesService])
], CoursesInstructorController);
//# sourceMappingURL=acesso_Instrutor.controller.js.map