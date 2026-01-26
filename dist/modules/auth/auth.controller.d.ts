import { AuthService } from './auth.service';
import { ValidateTokenDto } from './dto/validate-token-dto';
import { createUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { atuaUserDto } from './dto/atuaUser.dto';
export declare class AuthController {
    private readonly authService;
    private readonly firebaseAdminService;
    constructor(authService: AuthService, firebaseAdminService: FirebaseAdminService);
    validate(Body: ValidateTokenDto): Promise<import("firebase-admin/auth").DecodedIdToken>;
    signup(body: createUserDto): Promise<{
        codigoSegurança: string;
        email: string | undefined;
        nome: string | undefined;
        cargo: string;
    }>;
    LoginDto(body: LoginDto): Promise<{
        IDToken: any;
        refreshToken: any;
        TempoIn: any;
        IDdeUsuario: any;
    }>;
    registerFcmToken(req: Request & {
        user: {
            uid: string;
            email: string;
            role: string;
        };
    }, body: {
        token: string;
    }): Promise<{
        ok: boolean;
    }>;
    atulizarUsuario(targetUid: string, data: atuaUserDto, req: any): Promise<{
        success: boolean;
        message: string;
        requireLogin: boolean;
    }>;
    deletarMinhConta(req: any): Promise<{
        success: boolean;
        message: string;
    }>;
}
