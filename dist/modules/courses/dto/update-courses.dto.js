"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateCoursesDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const create_courses_dto_1 = require("./create-courses.dto");
class UpdateCoursesDto extends (0, swagger_1.PartialType)(create_courses_dto_1.createCoursesDto) {
}
exports.UpdateCoursesDto = UpdateCoursesDto;
//# sourceMappingURL=update-courses.dto.js.map