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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const firebase_admin_service_1 = require("../firebase-admin/firebase-admin.service");
const courses_service_1 = require("../courses/courses.service");
let AdminService = class AdminService {
    firebaseAdmin;
    coursesService;
    constructor(firebaseAdmin, coursesService) {
        this.firebaseAdmin = firebaseAdmin;
        this.coursesService = coursesService;
    }
    async getDashboard() {
        const firestore = this.firebaseAdmin.getFirebase();
        const totalMatriculasSnap = await firestore.collection('Matriculas').count().get();
        const totalMatriculas = totalMatriculasSnap.data().count ?? 0;
        const cursosPopularesSnap = await firestore.collection('Cursos').where('published', '==', true).orderBy('matriculasCount', 'desc').
            limit(5).get();
        const cursosPopulares = cursosPopularesSnap.docs.map((doc) => ({
            id: doc.id,
            title: doc.data().title,
            matriculasCount: doc.data().matriculasCount ?? 0,
            totalAulas: doc.data().totalAulas ?? 0,
        }));
        const retencaoSnap = await firestore.collection('Matriculas').where('progressoCurso', '>=', 50).count().get();
        const retidos = retencaoSnap.data().count ?? 0;
        const retencaoMedia = totalMatriculas > 0 ? Math.round((retidos / totalMatriculas) * 100) : 0;
        const matriculasRef = firestore.collection('Matriculas');
        const [faixa0a25Snap, faixa26a50Snap, faixa51a75Snap, faixa76a99Snap, faixa100Snap] = await Promise.all([
            matriculasRef.where('progressoCurso', '>=', 0).
                where('progressoCurso', '<=', 25).count().get(),
            matriculasRef.where('progressoCurso', '>=', 26).
                where('progresso', '<=', 50).count().get(),
            matriculasRef.where('progresso', '>=', 51).
                where('progresso', '<=', 75).count().get(),
            matriculasRef.where('progresso', '>=', 76).
                where('progresso', '<=', 99).count().get(),
            matriculasRef.where('progresso', '==', 100).count().get(),
        ]);
        const distribuicaoProgresso = {
            faixa0a25Snap: faixa0a25Snap.data().count ?? 0,
            faixa26a50Snap: faixa26a50Snap.data().count ?? 0,
            faixa51a75Snap: faixa51a75Snap.data().count ?? 0,
            faixa76a99Snap: faixa76a99Snap.data().count ?? 0,
            faixa100Snap: faixa100Snap.data().count ?? 0,
        };
        return {
            totalMatriculas,
            cursosPopulares,
            retencaoMedia,
            distribuicaoProgresso,
            timestamp: new Date().toISOString(),
        };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_admin_service_1.FirebaseAdminService,
        courses_service_1.CoursesService])
], AdminService);
//# sourceMappingURL=admin.service.js.map