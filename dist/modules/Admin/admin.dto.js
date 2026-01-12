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
exports.RenameMateriaDto = exports.ChangeInstructorDto = exports.SetRoleDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class SetRoleDto {
    uid;
}
exports.SetRoleDto = SetRoleDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'O UID do usuário que terá o papel alterado',
        example: 'ZPJxoFgQfqcbK4AfjEupozcRyvm1',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SetRoleDto.prototype, "uid", void 0);
class ChangeInstructorDto {
    novoInstrutorUid;
}
exports.ChangeInstructorDto = ChangeInstructorDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'UID do novo professor responsável pelo curso',
        example: 'novo_professor_uid_123',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ChangeInstructorDto.prototype, "novoInstrutorUid", void 0);
class RenameMateriaDto {
    novoNome;
}
exports.RenameMateriaDto = RenameMateriaDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'O novo nome para a matéria',
        example: 'Matemática Avançada',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], RenameMateriaDto.prototype, "novoNome", void 0);
//# sourceMappingURL=admin.dto.js.map