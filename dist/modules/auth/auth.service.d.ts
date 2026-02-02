import { DecodedIdToken } from 'firebase-admin/auth';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { createUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateUserDto } from './dto/atuaUser.dto';
export declare class AuthService {
    private readonly firebaseAdminService;
    private readonly logger;
    firestore: any;
    constructor(firebaseAdminService: FirebaseAdminService);
    validateToken(idToken: string): Promise<DecodedIdToken>;
    createUser(data: createUserDto): Promise<{
        codigoSegurança: string;
        email: string | undefined;
        nome: string | undefined;
        cargo: string;
    }>;
    login(data: LoginDto): Promise<{
        IDToken: any;
        refreshToken: any;
        TempoIn: any;
        IDdeUsuario: any;
    }>;
    updateUser(uid: string, data: UpdateUserDto): Promise<{
        success: boolean;
        message: string;
        requireLogin: boolean;
        nomeAtualizado: string;
    }>;
    private atualizarMatriculasAluno;
    deleteUserAccount(userUid: string, isAdminAction?: boolean): Promise<{
        success: boolean;
        message: string;
    }>;
}
