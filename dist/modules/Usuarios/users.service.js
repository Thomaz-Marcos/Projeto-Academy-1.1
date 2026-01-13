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
var UsersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const firebase_admin_service_1 = require("../firebase-admin/firebase-admin.service");
let UsersService = UsersService_1 = class UsersService {
    firebaseAdminService;
    logger = new common_1.Logger(UsersService_1.name);
    firestore;
    constructor(firebaseAdminService) {
        this.firebaseAdminService = firebaseAdminService;
        this.firestore = this.firebaseAdminService.getFirebase();
    }
    async updateUser(uid, data) {
        this.logger.log(`🔄 Iniciando update do usuário ${uid}...`);
        try {
            const updateData = {};
            if (data.displayName)
                updateData.displayName = data.displayName;
            if (data.email) {
                updateData.email = data.email;
                updateData.emailVerified = false;
            }
            if (data.password) {
                updateData.password = data.password;
            }
            if (Object.keys(updateData).length === 0) {
                throw new common_1.BadRequestException('Nenhum dado enviado.');
            }
            const userRecord = await this.firebaseAdminService.getAuth().updateUser(uid, updateData);
            if (data.password) {
                await this.firebaseAdminService.getAuth().revokeRefreshTokens(uid);
            }
            return {
                success: true,
                message: 'Perfil atualizado.',
                requireLogin: !!data.password
            };
        }
        catch (error) {
            this.logger.error(`Erro ao atualizar: ${error.message}`);
            throw error;
        }
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = UsersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_admin_service_1.FirebaseAdminService])
], UsersService);
//# sourceMappingURL=users.service.js.map