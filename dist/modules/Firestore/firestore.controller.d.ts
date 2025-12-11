import { FirebaseService } from './firestore.service';
import { InventarioDto } from './schemas';
export declare class FirestoreController {
    private readonly firebaseService;
    constructor(firebaseService: FirebaseService);
    addDocument(collection: string, data: InventarioDto): Promise<{
        id: string;
    }>;
    getDocument(collection: string, id: string): Promise<unknown>;
    updateDocument(collection: string, id: string, data: Partial<InventarioDto>): Promise<void>;
    deleteDocument(collection: string, id: string): Promise<void>;
    getAllDocuments(collection: string, limit: number, startAfter?: string): Promise<any[]>;
    pingFirestore(): Promise<{
        ok: boolean;
        count: number;
    }>;
}
