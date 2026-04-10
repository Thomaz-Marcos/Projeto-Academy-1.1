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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const firestore_auth_guard_1 = require("../auth/firestore-auth.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
const firebase_admin_service_1 = require("../firebase-admin/firebase-admin.service");
const roles_guard_1 = require("../auth/roles.guard");
const courses_service_1 = require("./../courses/courses.service");
const admin_service_1 = require("./admin.service");
const swagger_1 = require("@nestjs/swagger");
const admin_dto_1 = require("./admin.dto");
let AdminController = class AdminController {
    firebaseAdmin;
    coursesService;
    adminService;
    constructor(firebaseAdmin, coursesService, adminService) {
        this.firebaseAdmin = firebaseAdmin;
        this.coursesService = coursesService;
        this.adminService = adminService;
    }
    async bootstrapAdmin(uid) {
        await this.firebaseAdmin.setUserRole(uid, 'ADMIN');
        return { success: true, uid, role: 'ADMIN' };
    }
    async setInstrutor(body) {
        return this.adminService.promoverUsuario(body.uid, 'Instrutor');
    }
    async deleteUser(uid) {
        await this.firebaseAdmin.deleteUser(uid);
        return { success: true, uid };
    }
    async setAdmin(body) {
        return this.adminService.promoverUsuario(body.uid, 'ADMIN');
    }
    async setEstudante(body) {
        return this.adminService.promoverUsuario(body.uid, 'Estudante');
    }
    async mudarInstrutor(courseId, body) {
        const curso = await this.coursesService.forceChangeOwner(courseId, body.novoInstrutorUid);
        return { success: true, curso };
    }
    async getDashboard() {
        return this.adminService.getDashboard();
    }
    async deleteArquivadosDefinitivos(req, id) {
        return this.adminService.deletaCursoArquivado(id, req.user.uid, req.user.role);
    }
    async renomearmateria(nomeAual, body) {
        return this.adminService.moveMateria(nomeAual, body.novoNome);
    }
    async deleteMateria(req, id) {
        return this.adminService.deleteMateriaCompleta(id, req.user.role);
    }
    async listaUsuarios(limit = 20, paginaToken) {
        console.log('Params recebidos:', { limit, paginaToken });
        return this.adminService.listaUsuario(limit, paginaToken);
    }
    async banirUsuario(uid, banir) {
        return this.adminService.banirUsuario(uid, banir);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Post)('bootstrap-admin'),
    __param(0, (0, common_1.Body)('uid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "bootstrapAdmin", null);
__decorate([
    (0, common_1.Post)('set-instrutor'),
    (0, roles_decorator_1.roles)('ADMIN'),
    (0, swagger_1.ApiOperation)({ summary: 'Promover usuário a Instrutor' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_dto_1.SetRoleDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "setInstrutor", null);
__decorate([
    (0, common_1.Delete)('users/:uid'),
    (0, roles_decorator_1.roles)('ADMIN'),
    __param(0, (0, common_1.Param)('uid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteUser", null);
__decorate([
    (0, common_1.Post)('set-admin'),
    (0, roles_decorator_1.roles)('ADMIN'),
    (0, swagger_1.ApiOperation)({ summary: 'Promover usuário a Admin' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_dto_1.SetRoleDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "setAdmin", null);
__decorate([
    (0, common_1.Post)('set-estudante'),
    (0, roles_decorator_1.roles)('ADMIN'),
    (0, swagger_1.ApiOperation)({ summary: 'Rebaixar usuário para Estudante' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_dto_1.SetRoleDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "setEstudante", null);
__decorate([
    (0, common_1.Post)('cursos/:courseId/mudar-instrutor'),
    (0, roles_decorator_1.roles)('ADMIN'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, admin_dto_1.ChangeInstructorDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "mudarInstrutor", null);
__decorate([
    (0, common_1.Get)('dashboard'),
    (0, roles_decorator_1.roles)('ADMIN'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Delete)(':courseId/arquivados/definitivo'),
    (0, roles_decorator_1.roles)('ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteArquivadosDefinitivos", null);
__decorate([
    (0, common_1.Patch)('materias/admin/:nomeAtual/renomear'),
    (0, roles_decorator_1.roles)('ADMIN'),
    __param(0, (0, common_1.Param)('nomeAtual')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, admin_dto_1.RenameMateriaDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "renomearmateria", null);
__decorate([
    (0, common_1.Delete)('materias/:id'),
    (0, roles_decorator_1.roles)('ADMIN'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteMateria", null);
__decorate([
    (0, common_1.Get)('Usuarios'),
    (0, roles_decorator_1.roles)('ADMIN'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar usuários com paginação' }),
    (0, swagger_1.ApiQuery)({ name: 'paginaToken', required: false, description: 'Token para a próxima página (deixe vazio na 1ª vez)' }),
    __param(0, (0, common_1.Query)('limit')),
    __param(1, (0, common_1.Query)('paginaToken')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "listaUsuarios", null);
__decorate([
    (0, common_1.Patch)('users/:uid/banir'),
    (0, roles_decorator_1.roles)('ADMIN'),
    (0, swagger_1.ApiOperation)({ summary: 'Banir (true) ou desbanir (false) usuário' }),
    __param(0, (0, common_1.Param)('uid')),
    __param(1, (0, common_1.Body)('banir')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Boolean]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "banirUsuario", null);
exports.AdminController = AdminController = __decorate([
    (0, swagger_1.ApiTags)('Admin'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(firestore_auth_guard_1.FirebaseAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('admin'),
    __metadata("design:paramtypes", [firebase_admin_service_1.FirebaseAdminService, courses_service_1.CoursesService,
        admin_service_1.AdminService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map