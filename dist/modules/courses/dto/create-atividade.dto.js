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
exports.UpdateAtividadeDto = exports.CreateAtividadeDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreateAtividadeDto {
    titulo;
    slung;
    descrição;
    tipo;
    pontuacaoMaxima;
    ordem;
    datalimite;
    enunciado;
    opcoes;
    respostaCorreta;
    pesoNaNota;
}
exports.CreateAtividadeDto = CreateAtividadeDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Título curto da atividade',
        example: 'Quiz sobre Decorators',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateAtividadeDto.prototype, "titulo", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Atividade-de-Decorators',
        description: 'ID personalizado para o curso(sem espaço). Se for vazio, vai ser gerado um automatico(ex:jamplnPg).'
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateAtividadeDto.prototype, "slung", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Descrição detalhada do que o aluno deve fazer',
        example: 'Responda as questões abaixo para testar seu conhecimento sobre Class Validators.',
    }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAtividadeDto.prototype, "descri\u00E7\u00E3o", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Tipo da atividade, define o comportamento da interface',
        enum: ['Quiz', 'ExercicioTexto', 'Upload'],
        example: 'Quiz',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsIn)(['Quiz', 'ExercicioTexto', 'Upload']),
    __metadata("design:type", String)
], CreateAtividadeDto.prototype, "tipo", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Pontos máximos que essa atividade vale (ex: 10, 100)',
        example: 10,
        minimum: 0,
    }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateAtividadeDto.prototype, "pontuacaoMaxima", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Ordem de exibição na lista de aulas/atividades',
        example: 1,
        minimum: 1,
    }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateAtividadeDto.prototype, "ordem", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Data limite para entrega (formato ISO 8601)',
        example: '2026-02-20T23:59:00Z',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAtividadeDto.prototype, "datalimite", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Enunciado da questão (para Exercício Texto ou Quiz)',
        example: 'Qual decorator usamos para validar se um campo é string?',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAtividadeDto.prototype, "enunciado", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Lista de alternativas (apenas para tipo Quiz)',
        type: [String],
        example: ['@IsNumber()', '@IsString()', '@IsBoolean()'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CreateAtividadeDto.prototype, "opcoes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'A resposta correta exata (deve ser igual a uma das opções)',
        example: '@IsString()',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAtividadeDto.prototype, "respostaCorreta", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Peso dessa atividade na média final (ex: 0.5 para 50%)',
        example: 1,
        minimum: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateAtividadeDto.prototype, "pesoNaNota", void 0);
class UpdateAtividadeDto {
    titulo;
    descrição;
    tipo;
    pontuacaoMaxima;
    ordem;
    datalimite;
    enunciado;
    opcoes;
    respostaCorreta;
    pesoNaNota;
}
exports.UpdateAtividadeDto = UpdateAtividadeDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Título curto da atividade',
        example: 'Quiz sobre Decorators (Revisado)',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateAtividadeDto.prototype, "titulo", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Descrição detalhada',
        example: 'Nova descrição atualizada.',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateAtividadeDto.prototype, "descri\u00E7\u00E3o", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Tipo da atividade',
        enum: ['Quiz', 'ExercicioTexto', 'Upload'],
        example: 'Quiz',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsIn)(['Quiz', 'ExercicioTexto', 'Upload']),
    __metadata("design:type", String)
], UpdateAtividadeDto.prototype, "tipo", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Pontuação máxima',
        example: 20,
        minimum: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateAtividadeDto.prototype, "pontuacaoMaxima", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Ordem de exibição',
        example: 2,
        minimum: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], UpdateAtividadeDto.prototype, "ordem", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Data limite (ISO)',
        example: '2026-03-01T23:59:00Z',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateAtividadeDto.prototype, "datalimite", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Enunciado da questão',
        example: 'Pergunta atualizada?',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateAtividadeDto.prototype, "enunciado", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Lista de alternativas atualizada',
        type: [String],
        example: ['A', 'B', 'C'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], UpdateAtividadeDto.prototype, "opcoes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Nova resposta correta',
        example: 'A',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateAtividadeDto.prototype, "respostaCorreta", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Peso na nota final',
        example: 0.5,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateAtividadeDto.prototype, "pesoNaNota", void 0);
//# sourceMappingURL=create-atividade.dto.js.map