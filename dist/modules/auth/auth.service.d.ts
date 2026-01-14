import { DecodedIdToken } from 'firebase-admin/auth';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { createUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { atuaUserDto } from './dto/atuaUser.dto';
export declare class AuthService {
    private readonly firebaseAdminService;
    private readonly logger;
    constructor(firebaseAdminService: FirebaseAdminService);
    validateToken(idToken: string): Promise<DecodedIdToken>;
    createUser(data: createUserDto): Promise<{
        uid: string;
        email: string | undefined;
        displayName: string | undefined;
        role: string;
    }>;
    login(data: LoginDto): Promise<{
        idToken: any;
        refreshToken: any;
        expiresIn: any;
        localId: any;
    }>;
    updateUser(uid: string, data: atuaUserDto): Promise<{
        success: boolean;
        message: string;
        requireLogin: boolean;
    }>;
}
