import { OnModuleInit } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { createUserDto } from '../auth/dto/create-user.dto';
import { UserRecord } from 'firebase-admin/auth';
export declare class FirebaseAdminService implements OnModuleInit {
    private readonly logger;
    onModuleInit(): void;
    getFirestore(): admin.firestore.Firestore;
    getFirebase(): admin.firestore.Firestore;
    getAuth(): import("firebase-admin/auth").Auth;
    getStorage(): import("node_modules/firebase-admin/lib/storage/storage").Storage;
    get messaging(): import("firebase-admin/messaging").Messaging;
    getUserByUid(uid: string): Promise<UserRecord>;
    verifyIdToken(token: string): Promise<import("firebase-admin/auth").DecodedIdToken>;
    setUserRole(uid: string, role: 'Estudante' | 'Instrutor' | 'ADMIN'): Promise<void>;
    deleteUser(uid: string): Promise<void>;
    revogarTokensRefresh(uid: string): Promise<void>;
    createUser(data: createUserDto): Promise<UserRecord>;
}
