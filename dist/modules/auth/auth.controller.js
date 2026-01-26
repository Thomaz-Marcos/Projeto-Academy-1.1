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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const validate_token_dto_1 = require("./dto/validate-token-dto");
const create_user_dto_1 = require("./dto/create-user.dto");
const login_dto_1 = require("./dto/login.dto");
const public_decorator_1 = require("./public.decorator");
const firestore_auth_guard_1 = require("./firestore-auth.guard");
const firebase_admin_service_1 = require("../firebase-admin/firebase-admin.service");
const swagger_1 = require("@nestjs/swagger");
const atuaUser_dto_1 = require("./dto/atuaUser.dto");
let AuthController = class AuthController {
    authService;
    firebaseAdminService;
    constructor(authService, firebaseAdminService) {
        this.authService = authService;
        this.firebaseAdminService = firebaseAdminService;
    }
    async validate(Body) {
        return await this.authService.validateToken(Body.token);
    }
    async signup(body) {
        return this.authService.createUser(body);
    }
    async LoginDto(body) {
        return this.authService.login(body);
    }
    async registerFcmToken(req, body) {
        const user = req.user;
        const firestore = this.firebaseAdminService.getFirebase();
        await firestore.collection('UserNotificationTokens').doc(user.uid).set({
            token: body.token,
            updatedAt: new Date(),
        }, { merge: true });
        return { ok: true };
    }
    async atulizarUsuario(targetUid, data, req) {
        const request = req.user;
        const isOwner = request.uid === targetUid;
        const isAdmin = request.role === 'ADMIN';
        if (!isOwner && !isAdmin) {
            throw new common_1.ForbiddenException({ statusCode: 403,
                message: 'Você não tem permissão para alterar os dados de outro usúario.',
                error: 'Forbidden' });
        }
        return this.authService.updateUser(targetUid, data);
    }
    async deletarMinhConta(req) {
        const userUid = req.user.uid;
        return this.authService.deleteUserAccount(userUid);
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('validate'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [validate_token_dto_1.ValidateTokenDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "validate", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('signup'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_user_dto_1.createUserDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "signup", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('Login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [login_dto_1.LoginDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "LoginDto", null);
__decorate([
    (0, common_1.UseGuards)(firestore_auth_guard_1.FirebaseAuthGuard),
    (0, common_1.Post)('me/fcm-token'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "registerFcmToken", null);
__decorate([
    (0, common_1.Patch)(':targetUid'),
    (0, common_1.UseGuards)(firestore_auth_guard_1.FirebaseAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Atualizar perfil de usuario',
        description: 'Permite que um usuario atualize seus proprios dados ou que o Admin atualizer qualque usuario.',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Usúario atualizado com sucesso' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Sem permissão para altera esse usúario' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Dados inválidos' }),
    __param(0, (0, common_1.Param)('targetUid')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, atuaUser_dto_1.atuaUserDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "atulizarUsuario", null);
__decorate([
    (0, common_1.Delete)('Conta'),
    (0, common_1.UseGuards)(firestore_auth_guard_1.FirebaseAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Excluir minha propria conta' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "deletarMinhConta", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('Auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        firebase_admin_service_1.FirebaseAdminService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map