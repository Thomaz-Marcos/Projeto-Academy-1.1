import * as admin from 'firebase-admin';
import { createUserDto } from '../auth/dto/create-user.dto';
import { UserRecord } from 'firebase-admin/auth';
import { getMessaging } from 'firebase-admin/messaging';
export declare class FirebaseAdminService {
    private readonly logger;
    constructor();
    getFirestore(): admin.firestore.Firestore;
    getFirebase(): admin.firestore.Firestore;
    getAuth(): import("firebase-admin/auth").Auth;
    get messaging(): typeof getMessaging;
    getUserByUid(uid: string): Promise<UserRecord>;
    verifyIdToken(token: string): Promise<import("firebase-admin/auth").DecodedIdToken>;
    setUserRole(uid: string, role: 'Estudante' | 'Instrutor' | 'ADMIN'): Promise<void>;
    deleteUser(uid: string): Promise<void>;
    revogarTokensRefresh(uid: string): Promise<void>;
    createUser(data: createUserDto): Promise<UserRecord>;
}
