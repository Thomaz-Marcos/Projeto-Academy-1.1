"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoursesModule = void 0;
const common_1 = require("@nestjs/common");
const acesso_publico_controller_1 = require("./controller/acesso_publico.controller");
const acesso_Aluno_controller_1 = require("./controller/acesso_Aluno.controller");
const acesso_Instrutor_controller_1 = require("./controller/acesso_Instrutor.controller");
const courses_service_1 = require("./courses.service");
const firebase_admin_module_1 = require("../firebase-admin/firebase-admin.module");
const auth_module_1 = require("../auth/auth.module");
const notifica__o_module_1 = require("../notifica\u00E7\u00E3o/notifica\u00E7\u00E3o.module");
let CoursesModule = class CoursesModule {
};
exports.CoursesModule = CoursesModule;
exports.CoursesModule = CoursesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            firebase_admin_module_1.FirebaseAdminModule,
            (0, common_1.forwardRef)(() => auth_module_1.AuthModule),
            notifica__o_module_1.NotificaçãoModule
        ],
        controllers: [
            acesso_publico_controller_1.CoursesPublicController,
            acesso_Aluno_controller_1.CoursesStudentController,
            acesso_Instrutor_controller_1.CoursesInstructorController
        ],
        providers: [courses_service_1.CoursesService],
        exports: [courses_service_1.CoursesService]
    })
], CoursesModule);
//# sourceMappingURL=courses.module.js.map