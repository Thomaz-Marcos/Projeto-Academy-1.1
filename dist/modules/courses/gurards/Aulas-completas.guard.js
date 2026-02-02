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
exports.AulasCompletasGuard = void 0;
const common_1 = require("@nestjs/common");
const firebase_admin_service_1 = require("../../firebase-admin/firebase-admin.service");
let AulasCompletasGuard = class AulasCompletasGuard {
    firebaseAdminService;
    constructor(firebaseAdminService) {
        this.firebaseAdminService = firebaseAdminService;
    }
    get firestore() {
        return this.firebaseAdminService.getFirebase();
    }
    async canActivate(context) {
        let userUid;
        let courseId;
        try {
            const req = context.switchToHttp().getRequest();
            const user = req.user;
            userUid = user?.uid;
            courseId = req.params.courseId;
            if (!userUid || !courseId) {
                throw new common_1.ForbiddenException('Dados inválidos para verificar liberação de prova.');
            }
            const matriculasSnap = await this.firestore
                .collection('Matriculas')
                .doc(courseId)
                .collection('alunos')
                .where('userUid', '==', userUid)
                .where('deleted', '!=', true)
                .limit(1)
                .get();
            if (matriculasSnap.empty) {
                throw new common_1.ForbiddenException('Você não está matriculado neste curso.');
            }
            const mData = matriculasSnap.docs[0].data();
            const totalAulas = mData.totalAulas ?? 0;
            const aulasConcluidas = mData.aulasConcluidas ?? 0;
            console.log(`🧐 GUARD AULAS: Concluídas: ${aulasConcluidas} / Total: ${totalAulas}`);
            if (!totalAulas || totalAulas <= 0) {
                throw new common_1.ForbiddenException('Curso sem aulas configuradas. Prova não pode ser liberada.');
            }
            if (aulasConcluidas < totalAulas) {
                throw new common_1.ForbiddenException('Você ainda não concluiu todas as aulas deste curso para fazer a prova.');
            }
            return true;
        }
        catch (error) {
            console.error('🔥 AulasCompletasGuard:', error?.message, { courseId, userUid });
            throw new common_1.ForbiddenException(`Aulas incompletas: ${error?.message}`);
        }
    }
};
exports.AulasCompletasGuard = AulasCompletasGuard;
exports.AulasCompletasGuard = AulasCompletasGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_admin_service_1.FirebaseAdminService])
], AulasCompletasGuard);
//# sourceMappingURL=Aulas-completas.guard.js.map