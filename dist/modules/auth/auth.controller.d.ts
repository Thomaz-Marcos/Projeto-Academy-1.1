import type { Request } from 'express';
import { AuthService } from './auth.service';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { ValidateTokenDto } from './dto/validate-token-dto';
import { createUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateUserDto } from './dto/atuaUser.dto';
interface AuthUser {
    uid: string;
    email: string;
    role: string;
}
interface AuthRequest extends Request {
    user: AuthUser;
}
export declare class AuthController {
    private readonly authService;
    private readonly firebaseAdminService;
    constructor(authService: AuthService, firebaseAdminService: FirebaseAdminService);
    validate(body: ValidateTokenDto): Promise<import("firebase-admin/auth").DecodedIdToken>;
    signup(body: createUserDto): Promise<{
        codigoSegurança: string;
        email: string | undefined;
        nome: string | undefined;
        cargo: string;
    }>;
    login(body: LoginDto): Promise<{
        IDToken: any;
        refreshToken: any;
        TempoIn: any;
        IDdeUsuario: any;
    }>;
    registerFcmToken(req: AuthRequest, body: {
        token: string;
    }): Promise<{
        ok: boolean;
    }>;
    atualizarUsuario(targetUid: string, data: UpdateUserDto, req: AuthRequest): Promise<{
        success: boolean;
        message: string;
        requireLogin: boolean;
        nomeAtualizado: string;
    }>;
    deletarMinhaConta(req: AuthRequest): Promise<{
        success: boolean;
        message: string;
    }>;
}
export {};
