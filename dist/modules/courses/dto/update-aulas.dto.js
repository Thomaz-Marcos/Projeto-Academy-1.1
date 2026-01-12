"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAulaDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const createaulas_1 = require("./createaulas");
class updateAulaDto extends (0, swagger_1.PartialType)(createaulas_1.createAulasDto) {
}
exports.updateAulaDto = updateAulaDto;
//# sourceMappingURL=update-aulas.dto.js.map