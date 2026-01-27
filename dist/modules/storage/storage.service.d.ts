import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
export interface UploadFileInput {
    filename: string;
    buffer: Buffer;
    mimeType: string;
}
export declare class StorageService {
    private readonly firebaseAdminService;
    private readonly logger;
    constructor(firebaseAdminService: FirebaseAdminService);
    private get bucket();
    uploadFile(file: UploadFileInput): Promise<{
        path: string;
        url: string;
        mimeType: string;
    }>;
    downloadFile(filePath: string): Promise<Buffer>;
    deleteFile(filePath: string): Promise<void>;
    getSignedUrl(filePath: string, expiresInMinutes?: number): Promise<string>;
}
