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
var CoursesPublicController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoursesPublicController = void 0;
const common_1 = require("@nestjs/common");
const courses_service_1 = require("../courses.service");
const public_decorator_1 = require("../../auth/public.decorator");
const swagger_1 = require("@nestjs/swagger");
let CoursesPublicController = CoursesPublicController_1 = class CoursesPublicController {
    coursesService;
    logger = new common_1.Logger(CoursesPublicController_1.name);
    constructor(coursesService) {
        this.coursesService = coursesService;
    }
    async getCursosDisponiveis() {
        return await this.coursesService.getAllPublished();
    }
    async getmaterias() {
        return this.coursesService.getAllMaterias();
    }
    async getCursosPorMateria(materia) {
        return this.coursesService.getCoursesByMateria(materia);
    }
};
exports.CoursesPublicController = CoursesPublicController;
__decorate([
    (0, common_1.Get)('Disponiveis'),
    (0, public_decorator_1.Public)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CoursesPublicController.prototype, "getCursosDisponiveis", null);
__decorate([
    (0, common_1.Get)('materias/todas'),
    (0, public_decorator_1.Public)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CoursesPublicController.prototype, "getmaterias", null);
__decorate([
    (0, common_1.Get)('materias/:materia'),
    (0, public_decorator_1.Public)(),
    __param(0, (0, common_1.Param)('materia')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CoursesPublicController.prototype, "getCursosPorMateria", null);
exports.CoursesPublicController = CoursesPublicController = CoursesPublicController_1 = __decorate([
    (0, swagger_1.ApiTags)('Cursos - Público'),
    (0, common_1.Controller)('cursos'),
    __metadata("design:paramtypes", [courses_service_1.CoursesService])
], CoursesPublicController);
//# sourceMappingURL=acesso_publico.controller.js.map