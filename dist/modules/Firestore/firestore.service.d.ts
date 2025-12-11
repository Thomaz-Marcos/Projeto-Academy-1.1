import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
export declare class FirebaseService {
    private readonly firebaseAdmin;
    private readonly logger;
    constructor(firebaseAdmin: FirebaseAdminService);
    addDocument<T extends object>(collection: string, data: T): Promise<{
        id: string;
    }>;
    getDocument<T>(collection: string, id: string): Promise<T>;
    updateDocument<T extends object>(collection: string, id: string, data: Partial<T>): Promise<void>;
    deleteDocument(collection: string, id: string): Promise<void>;
    getAllDocuments(collection: string, limit?: number, startAfter?: string): Promise<any[]>;
}
