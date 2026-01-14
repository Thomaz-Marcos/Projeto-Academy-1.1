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
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const firebase_admin_service_1 = require("../firebase-admin/firebase-admin.service");
let AuthService = AuthService_1 = class AuthService {
    firebaseAdminService;
    logger = new common_1.Logger(AuthService_1.name);
    constructor(firebaseAdminService) {
        this.firebaseAdminService = firebaseAdminService;
    }
    async validateToken(idToken) {
        try {
            return await this.firebaseAdminService.verifyIdToken(idToken);
        }
        catch (err) {
            const error = err;
            const code = error.code ||
                error.errorInfo?.code ||
                error.errorInfo?.errorCode ||
                'unknown';
            this.logger.error(`Token error code: ${code}`, error.stack);
            if (code === 'auth/id-token-expired') {
                throw new common_1.UnauthorizedException('Token expirado.');
            }
            if (code === 'auth/argument-error') {
                throw new common_1.UnauthorizedException('Token mal formatado ou inválido.');
            }
            throw new common_1.UnauthorizedException('Token inválido ou expirado.');
        }
    }
    async createUser(data) {
        const userRecord = await this.firebaseAdminService.createUser(data);
        await this.firebaseAdminService.setUserRole(userRecord.uid, 'Estudante');
        return {
            uid: userRecord.uid,
            email: userRecord.email,
            displayName: userRecord.displayName,
            role: 'Estudante'
        };
    }
    async login(data) {
        const apiKey = process.env.FIREBASE_API_KEY;
        if (!apiKey) {
            this.logger.error('FIREBASE_API_KEY NÃO CONFIGURADA NO .env');
            throw new common_1.UnauthorizedException('Configuração de autenticação inválida.');
        }
        const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=AIzaSyCY57arEp7iGiKpZgYnhKqUQAk6gXlcvBs`;
        const resp = await fetch(url, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
                email: data.email,
                password: data.password,
                returnSecureToken: true,
            }),
        });
        if (!resp.ok) {
            const err = await resp.json();
            this.logger.warn(`ERRO login Academia Everest:${JSON.stringify(err)}`);
            throw new common_1.UnauthorizedException('Credenciais Inválidas.');
        }
        const json = await resp.json();
        return {
            idToken: json.idToken,
            refreshToken: json.refreshToken,
            expiresIn: json.expiresIn,
            localId: json.localId,
        };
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
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_admin_service_1.FirebaseAdminService])
], AuthService);
//# sourceMappingURL=auth.service.js.map