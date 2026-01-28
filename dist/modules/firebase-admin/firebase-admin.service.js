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
var FirebaseAdminService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FirebaseAdminService = void 0;
const common_1 = require("@nestjs/common");
const admin = __importStar(require("firebase-admin"));
const dotenv = __importStar(require("dotenv"));
const messaging_1 = require("firebase-admin/messaging");
dotenv.config();
let FirebaseAdminService = FirebaseAdminService_1 = class FirebaseAdminService {
    logger = new common_1.Logger(FirebaseAdminService_1.name);
    onModuleInit() {
        if (!admin.apps.length) {
            const privateKey = process.env.FIREBASE_PRIVATE_KEY
                ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
                : undefined;
            if (!privateKey) {
                this.logger.error('Critico: FIREBASE_PRIVATE_KEY não encontrado nas variáveis de ambiente!');
                throw new Error('FIREBASE_PRIVATE_KEY missing');
            }
            admin.initializeApp({
                credential: admin.credential.cert({
                    projectId: process.env.FIREBASE_PROJECT_ID,
                    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                    privateKey: privateKey,
                }),
                storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
            });
            this.logger.log('Firebase admin SDK inicializado via variáveis de ambiente');
        }
    }
    getFirestore() {
        return admin.firestore();
    }
    getFirebase() {
        return admin.firestore();
    }
    getAuth() {
        return admin.auth();
    }
    getStorage() {
        return admin.storage();
    }
    get messaging() {
        return (0, messaging_1.getMessaging)();
    }
    async getUserByUid(uid) {
        const userRecord = await this.getAuth().getUser(uid);
        return userRecord;
    }
    async verifyIdToken(token) {
        const decoded = await this.getAuth().verifyIdToken(token, true);
        return decoded;
    }
    async setUserRole(uid, role) {
        await this.getAuth().setCustomUserClaims(uid, { role });
    }
    async deleteUser(uid) {
        await this.getAuth().deleteUser(uid);
    }
    async revogarTokensRefresh(uid) {
        this.logger.log(`Revogando tokens refresh do usuário: ${uid}`);
        await this.getAuth().revokeRefreshTokens(uid);
        this.logger.log(`Tokens revogados para ${uid}`);
    }
    async createUser(data) {
        try {
            const userRecord = await this.getAuth().createUser({
                email: data.email,
                password: data.password,
                displayName: data.displayName,
            });
            this.logger.log(`Usuario criado no Academia Everest: ${userRecord.uid}`);
            return userRecord;
        }
        catch (error) {
            this.logger.error(`Erro ao criar Usuario no Academia Everest`, error);
            throw error;
        }
    }
};
exports.FirebaseAdminService = FirebaseAdminService;
exports.FirebaseAdminService = FirebaseAdminService = FirebaseAdminService_1 = __decorate([
    (0, common_1.Injectable)()
], FirebaseAdminService);
//# sourceMappingURL=firebase-admin.service.js.map