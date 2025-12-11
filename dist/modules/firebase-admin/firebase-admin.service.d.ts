import * as admin from 'firebase-admin';
import { createUserDto } from '../auth/dto/create-user.dto';
import { UserRecord } from 'firebase-admin/auth';
export declare class FirebaseAdminService {
    private readonly logger;
    constructor();
    getFirebase(): admin.firestore.Firestore;
    getUserByUid(uid: string): Promise<UserRecord>;
    verifyIdToken(token: string): Promise<import("firebase-admin/auth").DecodedIdToken>;
    setUserRole(uid: string, role: 'Estudante' | 'Instrutor' | 'ADMIN'): Promise<void>;
    deleteUser(uid: string): Promise<void>;
    createUser(data: createUserDto): Promise<UserRecord>;
}
