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
var FirebaseService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FirebaseService = void 0;
const common_1 = require("@nestjs/common");
const firebase_admin_service_1 = require("../firebase-admin/firebase-admin.service");
let FirebaseService = FirebaseService_1 = class FirebaseService {
    firebaseAdmin;
    logger = new common_1.Logger(FirebaseService_1.name);
    constructor(firebaseAdmin) {
        this.firebaseAdmin = firebaseAdmin;
    }
    async addDocument(collection, data) {
        try {
            this.logger.log(`Adicionando documento na coleção ${collection}`);
            const docRef = await this.firebaseAdmin
                .getFirebase()
                .collection(collection)
                .add(data);
            return { id: docRef.id };
        }
        catch (error) {
            this.logger.error(`Erro ao adicionar docmento:${error}`);
            throw error;
        }
    }
    async getDocument(collection, id) {
        try {
            const snapshot = await this.firebaseAdmin
                .getFirebase()
                .collection(collection)
                .doc(id)
                .get();
            if (!snapshot.exists) {
                this.logger.warn(`Documento não encontrado: [${collection} ${id}]`);
                throw new common_1.NotFoundException(`Documento ${id} não encontrado em ${collection}`);
            }
            const data = snapshot.data();
            return { id: snapshot.id, ...data };
        }
        catch (error) {
            this.logger.log(`Erro ao busca docuemnto:${error}`);
            throw error;
        }
    }
    async updateDocument(collection, id, data) {
        try {
            await this.firebaseAdmin
                .getFirebase()
                .collection(collection)
                .doc(id)
                .update(data);
            this.logger.log(`Documento atualizado:[${collection} ${id}]`);
        }
        catch (error) {
            this.logger.error(`Erro ao atualizar documento:${error}`);
            throw error;
        }
    }
    async deleteDocument(collection, id) {
        try {
            await this.firebaseAdmin
                .getFirebase()
                .collection(collection)
                .doc(id)
                .delete();
            this.logger.log(`Documento removido:[${collection} ${id}]`);
        }
        catch (error) {
            this.logger.error(`Erro ao remover documento: ${error}`);
            throw error;
        }
    }
    async getAllDocuments(collection, limit = 20, startAfter) {
        try {
            let query = this.firebaseAdmin
                .getFirebase()
                .collection(collection)
                .limit(limit);
            if (startAfter) {
                const snap = await this.firebaseAdmin
                    .getFirebase()
                    .collection(collection)
                    .doc(startAfter)
                    .get();
                if (snap.exists) {
                    query = query.startAfter(snap);
                }
            }
            const snapshot = await query.get();
            return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        }
        catch (error) {
            this.logger.error(`Erro ao lista documento: ${error}`);
            throw error;
        }
    }
};
exports.FirebaseService = FirebaseService;
exports.FirebaseService = FirebaseService = FirebaseService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_admin_service_1.FirebaseAdminService])
], FirebaseService);
//# sourceMappingURL=firestore.service.js.map