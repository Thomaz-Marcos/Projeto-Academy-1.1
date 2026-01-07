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
exports.UpdateComentarioDto = exports.CreateComentarioDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreateComentarioDto {
    targetTyper;
    targetId;
    courseId;
    comentario;
    avaliação;
}
exports.CreateComentarioDto = CreateComentarioDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Tipo de alvo do comentario(curso ou aula)',
        enum: ['curso', 'aula'],
        example: 'aula'
    }),
    (0, class_validator_1.IsEnum)(['curso', 'aula'], { message: 'O tipo de ser "curso" ou "aula"' }),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateComentarioDto.prototype, "targetTyper", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID do curso ou da aula sendo comentada',
        example: 'aula_id_123'
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateComentarioDto.prototype, "targetId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'iD do curso ao qual o comentario pertence(Obrigatório mesmo se for aula)',
        example: 'curso_id_abc'
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateComentarioDto.prototype, "courseId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Conteúdo do comentário',
        example: 'Ótima explicação,mas fiquei com dúvida no minuto 5'
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'O comentário não pode estar vazio' }),
    __metadata("design:type", String)
], CreateComentarioDto.prototype, "comentario", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Avaliação de 1 a 5 estrelas',
        minimum: 1,
        maximum: 5,
        example: 5
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(5),
    __metadata("design:type", Number)
], CreateComentarioDto.prototype, "avalia\u00E7\u00E3o", void 0);
class UpdateComentarioDto {
    comentario;
    avaliação;
}
exports.UpdateComentarioDto = UpdateComentarioDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Novo texto do comentário',
        example: 'Texto atualizado...'
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], UpdateComentarioDto.prototype, "comentario", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Nova avaliação de 1 a 5 ',
        minimum: 1,
        maximum: 5
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(5),
    __metadata("design:type", Number)
], UpdateComentarioDto.prototype, "avalia\u00E7\u00E3o", void 0);
//# sourceMappingURL=comentarios.dto.js.map