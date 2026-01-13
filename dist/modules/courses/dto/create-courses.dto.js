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
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCoursesDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class createCoursesDto {
    titulo;
    slung;
    descrição;
    published = true;
    totalAulas;
    Materia;
    deleted = false;
}
exports.createCoursesDto = createCoursesDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'O titulo princiapal do curso',
        example: 'Curso de Programação',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], createCoursesDto.prototype, "titulo", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Curso-Programação-1 ou Programação-em-HTML',
        description: 'ID personalizado para o curso(sem espaço). Se for vazio, vai ser gerado um automatico(ex:jamplnPg).'
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], createCoursesDto.prototype, "slung", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Uma descricação detalhada sobre o conteudo do curso.',
        example: 'Aprenda a cria site em HTML.',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], createCoursesDto.prototype, "descri\u00E7\u00E3o", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Define se o curso ja está visivel para os alunos.',
        default: true,
        example: true,
    }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], createCoursesDto.prototype, "published", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Quantidade total de aulas prevista ou ja lançadas',
        example: 45,
    }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], createCoursesDto.prototype, "totalAulas", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Nome da matéria ou categoria a qual o curso pertece',
        example: 'Back-end'
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], createCoursesDto.prototype, "Materia", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Flag para soft delete(geralmente começa)',
        default: false,
        example: false,
    }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], createCoursesDto.prototype, "deleted", void 0);
//# sourceMappingURL=create-courses.dto.js.map