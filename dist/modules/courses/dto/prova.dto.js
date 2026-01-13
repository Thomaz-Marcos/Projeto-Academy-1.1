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
exports.UpdateProvaDto = exports.CreateQuestaoProvaDto = exports.CreateProvaDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreateProvaDto {
    titulo;
    slung;
    descricao;
    dataInicio;
    dataFim;
    tempoMinutos;
    pontuacaoMaxima;
    ordem;
    pesoNaNota;
    requisitoAulaId;
}
exports.CreateProvaDto = CreateProvaDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Título da prova',
        example: 'Avaliação Final de Backend',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateProvaDto.prototype, "titulo", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Prova-FinalBackEnd',
        description: 'ID personalizado para o curso(sem espaço). Se for vazio, vai ser gerado um automatico(ex:jamplnPg).'
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProvaDto.prototype, "slung", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Instruções ou descrição do conteúdo cobrado',
        example: 'Prova cobrindo todos os módulos de NestJS e Firestore.',
    }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProvaDto.prototype, "descricao", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Data e hora que a prova abre para os alunos (ISO 8601)',
        example: '2026-06-01T08:00:00Z',
    }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateProvaDto.prototype, "dataInicio", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Data e hora limite para entregar a prova',
        example: '2026-06-05T23:59:00Z',
    }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateProvaDto.prototype, "dataFim", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Tempo limite para realizar a prova após iniciada (em minutos)',
        example: 120,
        minimum: 1,
    }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateProvaDto.prototype, "tempoMinutos", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Nota máxima possível nessa prova (soma das questões)',
        example: 100,
        minimum: 0,
    }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateProvaDto.prototype, "pontuacaoMaxima", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Ordem de exibição na lista de conteúdos',
        example: 10,
        minimum: 1,
    }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateProvaDto.prototype, "ordem", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Peso dessa prova na nota final do curso (ex: 2.0)',
        example: 1,
        minimum: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateProvaDto.prototype, "pesoNaNota", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'ID de uma aula que o aluno deve ter assistido antes de fazer a prova',
        example: 'aula_uuid_123',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProvaDto.prototype, "requisitoAulaId", void 0);
class CreateQuestaoProvaDto {
    enunciado;
    tipo;
    opcoes;
    respostaCorreta;
    pontuacaoMaxima;
    pesoNaNota;
}
exports.CreateQuestaoProvaDto = CreateQuestaoProvaDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'O texto da pergunta',
        example: 'Qual o decorator usado para injetar services no NestJS?',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateQuestaoProvaDto.prototype, "enunciado", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Tipo da questão',
        enum: ['multipla_escolha', 'verdadeiro_falso', 'Dissertativa'],
        example: 'multipla_escolha',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsIn)(['multipla_escolha', 'verdadeiro_falso', 'Dissertativa']),
    __metadata("design:type", String)
], CreateQuestaoProvaDto.prototype, "tipo", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Opções de resposta (para múltipla escolha)',
        type: [String],
        example: ['@Injectable', '@Controller', '@Service'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CreateQuestaoProvaDto.prototype, "opcoes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Gabarito da questão (valor exato da opção correta)',
        example: '@Injectable',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateQuestaoProvaDto.prototype, "respostaCorreta", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Quanto vale essa questão específica',
        example: 10,
        minimum: 0,
    }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateQuestaoProvaDto.prototype, "pontuacaoMaxima", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Peso relativo da questão',
        example: 1,
        minimum: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateQuestaoProvaDto.prototype, "pesoNaNota", void 0);
class UpdateProvaDto {
    titulo;
    descricao;
    dataInicio;
    dataFim;
    tempoMinutos;
    pontuacaoMaxima;
    requisitoAulaId;
}
exports.UpdateProvaDto = UpdateProvaDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Novo título',
        example: 'Avaliação de Recuperação',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProvaDto.prototype, "titulo", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Nova descrição',
        example: 'Descrição atualizada...',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProvaDto.prototype, "descricao", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Nova data de início (ISO)',
        example: '2026-07-01T08:00:00Z',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], UpdateProvaDto.prototype, "dataInicio", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Nova data de fim (ISO)',
        example: '2026-07-05T23:59:00Z',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], UpdateProvaDto.prototype, "dataFim", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Novo tempo limite (minutos)',
        example: 60,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateProvaDto.prototype, "tempoMinutos", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Nova pontuação máxima',
        example: 50,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateProvaDto.prototype, "pontuacaoMaxima", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Novo pré-requisito (ID da aula)',
        example: 'aula_uuid_456',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProvaDto.prototype, "requisitoAulaId", void 0);
//# sourceMappingURL=prova.dto.js.map