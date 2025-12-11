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
var FirebaseAuthGuard_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FirebaseAuthGuard = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const public_decorator_1 = require("./public.decorator");
const core_1 = require("@nestjs/core");
let FirebaseAuthGuard = FirebaseAuthGuard_1 = class FirebaseAuthGuard {
    authService;
    reflector;
    logger = new common_1.Logger(FirebaseAuthGuard_1.name);
    constructor(authService, reflector) {
        this.authService = authService;
        this.reflector = reflector;
    }
    async canActivate(context) {
        const isPublic = this.reflector.getAllAndOverride(public_decorator_1.IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) {
            return true;
        }
        const request = context.switchToHttp().getRequest();
        console.log('>>> FirebaseAuthGuard chamado');
        this.logger.debug('Headers recebidos: ' + JSON.stringify(request.headers));
        const rawHeader = request.headers['authorization'] ||
            request.headers['valor'];
        this.logger.debug('Authorization recebido: ' + rawHeader);
        if (!rawHeader) {
            this.logger.warn('Tentativa sem header de autorização');
            throw new common_1.UnauthorizedException('Token não informado');
        }
        const parts = rawHeader.split(' ');
        const token = parts[1];
        if (!token) {
            this.logger.warn('Header Authorization mal formatado');
            throw new common_1.UnauthorizedException('Formato do token inválido');
        }
        try {
            const user = await this.authService.validateToken(token);
            request.user = {
                uid: user.uid,
                email: user.email,
                role: user.role || 'Estudante',
            };
            this.logger.log(`Autenticação bem-sucedida para UID:${user.uid}, role:${user.role}`);
            return true;
        }
        catch (error) {
            this.logger.warn('Token inválido ou expirado');
            throw new common_1.UnauthorizedException('Token inválido ou expirado');
        }
    }
};
exports.FirebaseAuthGuard = FirebaseAuthGuard;
exports.FirebaseAuthGuard = FirebaseAuthGuard = FirebaseAuthGuard_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        core_1.Reflector])
], FirebaseAuthGuard);
//# sourceMappingURL=firestore-auth.guard.js.map