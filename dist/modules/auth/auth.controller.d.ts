import { AuthService } from './auth.service';
import { ValidateTokenDto } from './dto/validate-token-dto';
import { createUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    validate(Body: ValidateTokenDto): Promise<import("firebase-admin/auth").DecodedIdToken>;
    signup(body: createUserDto): Promise<{
        uid: string;
        email: string | undefined;
        displayName: string | undefined;
        role: string;
    }>;
    LoginDto(body: LoginDto): Promise<{
        idToken: any;
        refreshToken: any;
        expiresIn: any;
        localId: any;
    }>;
}
