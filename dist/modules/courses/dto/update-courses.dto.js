"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateCoursesDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const create_courses_dto_1 = require("./create-courses.dto");
class UpdateCoursesDto extends (0, mapped_types_1.PartialType)(create_courses_dto_1.createCoursesDto) {
}
exports.UpdateCoursesDto = UpdateCoursesDto;
//# sourceMappingURL=update-courses.dto.js.map