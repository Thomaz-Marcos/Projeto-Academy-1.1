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
    firebaseAdminService;
    constructor(firebaseAdminService) {
        this.firebaseAdminService = firebaseAdminService;
    }
    get firestore() {
        return this.firebaseAdminService.getFirebase();
    }
    async canActivate(context) {
        const req = context.switchToHttp().getRequest();
        let rawCourseId = req.params.courseId;
        let cleanCourseId = rawCourseId;
        try {
            cleanCourseId = decodeURIComponent(rawCourseId).trim();
        }
        catch (e) { }
        const provaId = req.params.provaId?.trim();
        if (!cleanCourseId || !provaId)
            throw new common_1.ForbiddenException('IDs inválidos.');
        let cursoDocRef = null;
        const directRef = this.firestore.collection('Cursos').doc(cleanCourseId);
        const directSnap = await directRef.get();
        if (directSnap.exists) {
            cursoDocRef = directRef;
        }
        else {
            const querySnap = await this.firestore.collectionGroup('Cursos')
                .where('id', '==', cleanCourseId).limit(1).get();
            if (!querySnap.empty)
                cursoDocRef = querySnap.docs[0].ref;
        }
        if (!cursoDocRef)
            throw new common_1.ForbiddenException(`Curso '${cleanCourseId}' não encontrado.`);
        const provaRef = cursoDocRef.collection('Provas').doc(provaId);
        const provaDoc = await provaRef.get();
        if (!provaDoc.exists)
            throw new common_1.ForbiddenException('Prova não encontrada.');
        const data = provaDoc.data();
        const liberada = data.liberada ?? true;
        if (!liberada) {
            throw new common_1.ForbiddenException('Esta prova foi bloqueada pelo instrutor.');
        }
        req.params.courseId = cursoDocRef.id;
        return true;
    }
};
exports.ProvaLiberadaGuard = ProvaLiberadaGuard;
exports.ProvaLiberadaGuard = ProvaLiberadaGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_admin_service_1.FirebaseAdminService])
], ProvaLiberadaGuard);
//# sourceMappingURL=prova-liberada.guard.js.map