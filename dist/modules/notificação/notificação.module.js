"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificaçãoModule = void 0;
const common_1 = require("@nestjs/common");
const notifica_ao_service_1 = require("./notifica\u00E7ao.service");
const firebase_admin_module_1 = require("../firebase-admin/firebase-admin.module");
let NotificaçãoModule = class NotificaçãoModule {
};
exports.NotificaçãoModule = NotificaçãoModule;
exports.NotificaçãoModule = NotificaçãoModule = __decorate([
    (0, common_1.Module)({
        imports: [firebase_admin_module_1.FirebaseAdminModule],
        providers: [notifica_ao_service_1.NotificaçãoService],
        exports: [notifica_ao_service_1.NotificaçãoService],
    })
], NotificaçãoModule);
//# sourceMappingURL=notifica%C3%A7%C3%A3o.module.js.map