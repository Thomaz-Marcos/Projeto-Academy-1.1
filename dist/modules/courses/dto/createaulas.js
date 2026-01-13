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
exports.createAulasDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class createAulasDto {
    titulo;
    slung;
    descrição;
    ordem;
    tipo;
    pdfUrl;
    videoUrl;
    liveUrl;
    liveStartsAt;
    liveEndAt;
}
exports.createAulasDto = createAulasDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Título da aula',
        example: 'Introdução a Dragon Ball',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], createAulasDto.prototype, "titulo", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID personalizado para ULR(opcional)',
        example: 'Introdução-a-Dragon Ball',
        required: false
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], createAulasDto.prototype, "slung", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Descrição do conteúdo abordado',
        example: 'Nesta aula vamos aprender sobre luta.',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], createAulasDto.prototype, "descri\u00E7\u00E3o", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Número sequencial da aula no módulo',
        example: 1,
        minimum: 1,
    }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], createAulasDto.prototype, "ordem", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Tipo de conteúdo da aula',
        enum: ['PDF', 'Video_Gravado', 'LIVE'],
        example: 'Video_Gravado',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsIn)(['PDF', 'Video_Gravado', 'LIVE']),
    __metadata("design:type", String)
], createAulasDto.prototype, "tipo", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'URL do arquivo PDF (Obrigatório se tipo for PDF)',
        example: 'https://storage.googleapis.com/meu-bucket/arquivo.pdf',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], createAulasDto.prototype, "pdfUrl", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'URL do vídeo (Vimeo/YouTube) (Obrigatório se tipo for Video_Gravado)',
        example: 'https://vimeo.com/123456789',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], createAulasDto.prototype, "videoUrl", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Link da transmissão ao vivo (Obrigatório se tipo for LIVE)',
        example: 'https://youtube.com/live/xyz123',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], createAulasDto.prototype, "liveUrl", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Data e hora de início da Live (ISO 8601)',
        example: '2026-01-20T19:00:00.000Z',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", Date)
], createAulasDto.prototype, "liveStartsAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Data e hora prevista para o fim da Live',
        example: '2026-01-20T21:00:00.000Z',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", Date)
], createAulasDto.prototype, "liveEndAt", void 0);
//# sourceMappingURL=createaulas.js.map