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
exports.ProvaLiberadaGuard = void 0;
const common_1 = require("@nestjs/common");
const firebase_admin_service_1 = require("../../firebase-admin/firebase-admin.service");
let ProvaLiberadaGuard = class ProvaLiberadaGuard {
    FirebaseAdminService;
    constructor(FirebaseAdminService) {
        this.FirebaseAdminService = FirebaseAdminService;
    }
    get firestore() {
        return this.FirebaseAdminService.getFirebase();
    }
    async canActivate(context) {
        const req = context.switchToHttp().getRequest();
        const courseId = req.params.courseId;
        const provaId = req.params.provaId.trim();
        console.log(`🧐 GUARD PROVA: Verificando ID '${provaId}' na coleção 'Provas'`);
        if (!courseId || !provaId) {
            throw new common_1.ForbiddenException('Dados inválidos para verificar prova');
        }
        const provaRef = this.firestore.collection('Cursos').doc(courseId).collection('Provas').doc(provaId);
        const provaDoc = await provaRef.get();
        if (!provaDoc.exists) {
            throw new common_1.ForbiddenException('Prova não encontrada.');
        }
        const data = provaDoc.data();
        const liberada = data.liberada ?? true;
        const agora = new Date();
        const inicio = data.dataInicio && typeof data.dataInicio.toDate === 'function' ?
            data.dataInicio.toDate() :
            data.dataInicio ?
                new Date(data.dataInicio) : null;
        const fim = data.dataFim && typeof data.dataFim.toDate === 'function' ?
            data.dataFim.toDate() :
            data.dataFim ?
                new Date(data.dataFim) :
                null;
        if (!liberada) {
            throw new common_1.ForbiddenException('Esta prova ainda não foi liberada pelo instrutor.');
        }
        if (inicio && agora < inicio) {
            throw new common_1.ForbiddenException('Prova ainda não está disponível');
        }
        if (fim && agora > fim) {
            throw new common_1.ForbiddenException('O periodo desta prova já terminou');
        }
        return true;
    }
};
exports.ProvaLiberadaGuard = ProvaLiberadaGuard;
exports.ProvaLiberadaGuard = ProvaLiberadaGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_admin_service_1.FirebaseAdminService])
], ProvaLiberadaGuard);
//# sourceMappingURL=prova-liberada.guard.js.map