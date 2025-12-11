export interface UploadFileInput {
    filename: string;
    buffer: Buffer;
    mimeType: string;
}
export declare class StorageService {
    private readonly bucket;
    private readonly logger;
    constructor();
    uploadFile(file: UploadFileInput): Promise<{
        path: string;
        url: string;
        mimeType: string;
    }>;
    downloadFile(filePath: string): Promise<Buffer>;
    deleteFile(filePath: string): Promise<void>;
    getSignedUrl(filePath: string, expiresInMinutes?: number): Promise<string>;
}
