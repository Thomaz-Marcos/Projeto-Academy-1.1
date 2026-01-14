import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { atuaUserDto } from '../auth/dto/atuaUser.dto';
export declare class UsersService {
    private readonly firebaseAdminService;
    private readonly logger;
    private firestore;
    constructor(firebaseAdminService: FirebaseAdminService);
    updateUser(uid: string, data: atuaUserDto): Promise<{
        success: boolean;
        message: string;
        requireLogin: boolean;
    }>;
}
