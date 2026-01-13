"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const auth_module_1 = require("./modules/auth/auth.module");
const storage_module_1 = require("./modules/storage/storage.module");
const firebase_admin_module_1 = require("./modules/firebase-admin/firebase-admin.module");
const courses_module_1 = require("./modules/courses/courses.module");
const firestore_auth_guard_1 = require("./modules/auth/firestore-auth.guard");
const roles_guard_1 = require("./modules/auth/roles.guard");
const admin_module_1 = require("./modules/Admin/admin.module");
const jogo_module_1 = require("./modules/jogo/jogo.module");
const event_emitter_1 = require("@nestjs/event-emitter");
const users_module_1 = require("./modules/Usuarios/users.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            auth_module_1.AuthModule,
            storage_module_1.StorageModule,
            firebase_admin_module_1.FirebaseAdminModule,
            courses_module_1.CoursesModule,
            admin_module_1.AdminModule,
            jogo_module_1.jogoModule,
            users_module_1.UsersModule,
            event_emitter_1.EventEmitterModule.forRoot(),
        ],
        controllers: [],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: firestore_auth_guard_1.FirebaseAuthGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: roles_guard_1.RolesGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map