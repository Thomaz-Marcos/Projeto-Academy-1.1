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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FirestoreController = void 0;
const common_1 = require("@nestjs/common");
const firestore_service_1 = require("./firestore.service");
const schemas_1 = require("./schemas");
let FirestoreController = class FirestoreController {
    firebaseService;
    constructor(firebaseService) {
        this.firebaseService = firebaseService;
    }
    addDocument(collection, data) {
        return this.firebaseService.addDocument(collection, data);
    }
    getDocument(collection, id) {
        return this.firebaseService.getDocument(collection, id);
    }
    updateDocument(collection, id, data) {
        return this.firebaseService.updateDocument(collection, id, data);
    }
    deleteDocument(collection, id) {
        return this.firebaseService.deleteDocument(collection, id);
    }
    getAllDocuments(collection, limit, startAfter) {
        return this.firebaseService.getAllDocuments(collection, limit, startAfter);
    }
    async pingFirestore() {
        const snapshot = await this.firebaseService.getAllDocuments('test', 1);
        return {
            ok: true,
            count: snapshot.length,
        };
    }
};
exports.FirestoreController = FirestoreController;
__decorate([
    (0, common_1.Post)('Add/:collection'),
    __param(0, (0, common_1.Param)('collection')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, schemas_1.InventarioDto]),
    __metadata("design:returntype", void 0)
], FirestoreController.prototype, "addDocument", null);
__decorate([
    (0, common_1.Get)('get/:collection/:id'),
    __param(0, (0, common_1.Param)('collection')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], FirestoreController.prototype, "getDocument", null);
__decorate([
    (0, common_1.Put)('update/:collection/:id'),
    __param(0, (0, common_1.Param)('collection')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], FirestoreController.prototype, "updateDocument", null);
__decorate([
    (0, common_1.Delete)('delete/:collection/:id'),
    __param(0, (0, common_1.Param)('collection')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], FirestoreController.prototype, "deleteDocument", null);
__decorate([
    (0, common_1.Get)('list/:collection'),
    __param(0, (0, common_1.Param)('collection')),
    __param(1, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(20), common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('startAfter')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, String]),
    __metadata("design:returntype", void 0)
], FirestoreController.prototype, "getAllDocuments", null);
__decorate([
    (0, common_1.Get)('ping'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FirestoreController.prototype, "pingFirestore", null);
exports.FirestoreController = FirestoreController = __decorate([
    (0, common_1.Controller)('Firestore'),
    __metadata("design:paramtypes", [firestore_service_1.FirebaseService])
], FirestoreController);
//# sourceMappingURL=firestore.controller.js.map