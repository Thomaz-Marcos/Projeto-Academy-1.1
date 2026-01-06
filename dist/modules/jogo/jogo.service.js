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
var JogoService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.JogoService = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const firebase_admin_service_1 = require("../firebase-admin/firebase-admin.service");
let JogoService = JogoService_1 = class JogoService {
    firebase;
    logger = new common_1.Logger(JogoService_1.name);
    constructor(firebase) {
        this.firebase = firebase;
    }
    async handleAulaConcluida(payload) {
        const { userUid, courseId } = payload;
        this.logger.log(`Processo XP para usuario ${userUid} no curso ${courseId}`);
        const firestore = this.firebase.getFirebase();
        const userRef = firestore.collection('users').doc(userUid);
        const gamificationRef = userRef.collection('gamification').doc('perfil');
        try {
            await firestore.runTransaction(async (t) => {
                const doc = await t.get(gamificationRef);
                const data = doc.data() || { xpTotal: 0, nivel: 1, aulasConcluidasTotal: 0, conquistas: [] };
                let novoXp = (data.xpTotal || 0) + 50;
                let totalAulas = (data.aulasConcluidasTotal || 0) + 1;
                let novoNivel = Math.floor(novoXp / 1000) + 1;
                let conquistas = data.conquistas || [];
                let novasConquistas = [];
                if (totalAulas === 1 && !conquistas.includes('primeiros_passos')) {
                    novasConquistas.push('primeiros_passos');
                }
                if (totalAulas === 10 && !conquistas.includes('estudioso')) {
                    novasConquistas.push('estudioso');
                }
                t.set(gamificationRef, {
                    xpTotal: novoXp,
                    nivel: novoNivel,
                    aulasConcluidasTotal: totalAulas,
                    conquistas: [...conquistas, ...novasConquistas],
                    updatesAt: new Date()
                }, { merge: true });
                if (novasConquistas.length > 0) {
                    this.logger.log(`Usuário desbloqueou: ${novasConquistas.join(',')}`);
                }
            });
        }
        catch (error) {
            this.logger.log('Erro ao processo gamificação', error);
        }
    }
};
exports.JogoService = JogoService;
__decorate([
    (0, event_emitter_1.OnEvent)('aula.concluida'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], JogoService.prototype, "handleAulaConcluida", null);
exports.JogoService = JogoService = JogoService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_admin_service_1.FirebaseAdminService])
], JogoService);
//# sourceMappingURL=jogo.service.js.map