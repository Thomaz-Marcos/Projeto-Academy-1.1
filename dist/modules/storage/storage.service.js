"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var StorageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageService = void 0;
const common_1 = require("@nestjs/common");
const admin = __importStar(require("firebase-admin"));
let StorageService = StorageService_1 = class StorageService {
    bucket;
    logger = new common_1.Logger(StorageService_1.name);
    constructor() {
        if (!admin.apps.length) {
            throw new Error('Firebase Admin não foi inicializado. Verifique o FirebaseAdminModule.');
        }
        this.bucket = admin.storage().bucket();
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
    __metadata("design:paramtypes", [])
], StorageService);
//# sourceMappingURL=storage.service.js.map