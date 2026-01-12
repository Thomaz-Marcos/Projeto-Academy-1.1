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
exports.ResponderProvaDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class ResponderProvaDto {
    respostas;
}
exports.ResponderProvaDto = ResponderProvaDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Lista ordenada com as respostas do aluno. A ordem deve corresponder exatamente à ordem das questões na prova.',
        example: ['Alternativa A', 'Verdadeiro', 'O encapsulamento protege os dados...'],
        type: [String],
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'O array de respostas não pode estar vazio.' }),
    (0, class_validator_1.IsString)({ each: true, message: 'Cada resposta deve ser um texto (string).' }),
    __metadata("design:type", Array)
], ResponderProvaDto.prototype, "respostas", void 0);
//# sourceMappingURL=responder-prova.dto.js.map