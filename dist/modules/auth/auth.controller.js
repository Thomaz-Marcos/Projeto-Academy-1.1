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
const swagger_1 = require("@nestjs/swagger");
const auth_service_1 = require("./auth.service");
const firebase_admin_service_1 = require("../firebase-admin/firebase-admin.service");
const validate_token_dto_1 = require("./dto/validate-token-dto");
const create_user_dto_1 = require("./dto/create-user.dto");
const login_dto_1 = require("./dto/login.dto");
const atuaUser_dto_1 = require("./dto/atuaUser.dto");
const public_decorator_1 = require("./public.decorator");
const firestore_auth_guard_1 = require("./firestore-auth.guard");
let AuthController = class AuthController {
    authService;
    firebaseAdminService;
    constructor(authService, firebaseAdminService) {
        this.authService = authService;
        this.firebaseAdminService = firebaseAdminService;
    }
    async validate(body) {
        return this.authService.validateToken(body.token);
    }
    async signup(body) {
        return this.authService.createUser(body);
    }
    async login(body) {
        return this.authService.login(body);
    }
    async registerFcmToken(req, body) {
        const { uid } = req.user;
        const firestore = this.firebaseAdminService.getFirebase();
        await firestore.collection('UserNotificationTokens').doc(uid).set({
            token: body.token,
            updatedAt: new Date(),
        }, { merge: true });
        return { ok: true };
    }
    async atualizarUsuario(targetUid, data, req) {
        console.log('🔍 TARGET UID:', targetUid);
        console.log('🔍 REQUEST UID:', req.user.uid);
        console.log('🔍 DATA BODY:', JSON.stringify(data, null, 2));
        const { uid: requestUid, role } = req.user;
        const isOwner = requestUid === targetUid;
        const isAdmin = role === 'ADMIN';
        if (!isOwner && !isAdmin) {
            throw new common_1.ForbiddenException({
                statusCode: 403,
                message: 'Você não tem permissão para alterar os dados de outro usuário.',
                error: 'Forbidden',
            });
        }
        return this.authService.updateUser(targetUid, data);
    }
    async deletarMinhaConta(req) {
        const { uid } = req.user;
        return this.authService.deleteUserAccount(uid);
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('validate'),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Token válido' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [validate_token_dto_1.ValidateTokenDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "validate", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('signup'),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Usuário criado' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_user_dto_1.createUserDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "signup", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('login'),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Login sucesso' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [login_dto_1.LoginDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.UseGuards)(firestore_auth_guard_1.FirebaseAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Post)('me/fcm-token'),
    (0, swagger_1.ApiOperation)({ summary: 'Registrar FCM token do usuário logado' }),
    (0, swagger_1.ApiBody)({ schema: { properties: { token: { type: 'string' } } } }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "registerFcmToken", null);
__decorate([
    (0, common_1.UseGuards)(firestore_auth_guard_1.FirebaseAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Patch)(':targetUid'),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ whitelist: true, transform: true })),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Atualizar perfil de usuário',
        description: 'Usuário atualiza próprios dados ou Admin atualiza qualquer.',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Usuário atualizado' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Sem permissão' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Dados inválidos' }),
    __param(0, (0, common_1.Param)('targetUid')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, atuaUser_dto_1.UpdateUserDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "atualizarUsuario", null);
__decorate([
    (0, common_1.UseGuards)(firestore_auth_guard_1.FirebaseAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Delete)('conta'),
    (0, swagger_1.ApiOperation)({ summary: 'Excluir minha própria conta' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Conta excluída' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "deletarMinhaConta", null);
exports.AuthController = AuthController = __decorate([
    (0, swagger_1.ApiTags)('auth'),
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        firebase_admin_service_1.FirebaseAdminService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map