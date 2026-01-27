"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var StorageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageService = void 0;
const common_1 = require("@nestjs/common");
const firebase_admin_service_1 = require("../firebase-admin/firebase-admin.service");
let StorageService = StorageService_1 = class StorageService {
    firebaseAdminService;
    logger = new common_1.Logger(StorageService_1.name);
    constructor(firebaseAdminService) {
        this.firebaseAdminService = firebaseAdminService;
    }
    get bucket() {
        return this.firebaseAdminService.getStorage().bucket();
    }
    async uploadFile(file) {
        const { filename, buffer, mimeType } = file;
        const filePath = `uploads/${Date.now()}-${filename}`;
        const fileRef = this.bucket.file(filePath);
        try {
            await fileRef.save(buffer, {
                contentType: mimeType,
                resumable: false,
            });
            const [url] = await fileRef.getSignedUrl({
                action: 'read',
                expires: Date.now() + 1000 * 60 * 60,
            });
            return {
                path: filePath,
                url,
                mimeType,
            };
        }
        catch (error) {
            this.logger.error('Erro ao enviar arquivo:', error);
            throw new common_1.InternalServerErrorException('Erro ao enviar arquivo para o Storage');
        }
    }
    async downloadFile(filePath) {
        try {
            const file = this.bucket.file(filePath);
            const [contents] = await file.download();
            this.logger.log(`Arquivo baixado: ${filePath}`);
            return contents;
        }
        catch (error) {
            this.logger.error('Erro ao baixar arquivo:', error);
            throw new common_1.InternalServerErrorException('Erro ao baixar arquivo do Storage');
        }
    }
    async deleteFile(filePath) {
        try {
            const file = this.bucket.file(filePath);
            await file.delete();
            this.logger.log(`Arquivo removido: ${filePath}`);
        }
        catch (error) {
            this.logger.error('Erro ao deletar arquivo:', error);
            throw new common_1.InternalServerErrorException('Erro ao deletar arquivo do Storage');
        }
    }
    async getSignedUrl(filePath, expiresInMinutes = 60) {
        try {
            const file = this.bucket.file(filePath);
            const [url] = await file.getSignedUrl({
                action: 'read',
                expires: Date.now() + expiresInMinutes * 60 * 1000,
            });
            return url;
        }
        catch (error) {
            this.logger.error('Erro ao gerar URL assinada:', error);
            throw new common_1.InternalServerErrorException('Erro ao gerar URL assinada');
        }
    }
};
exports.StorageService = StorageService;
exports.StorageService = StorageService = StorageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_admin_service_1.FirebaseAdminService])
], StorageService);
//# sourceMappingURL=storage.service.js.map