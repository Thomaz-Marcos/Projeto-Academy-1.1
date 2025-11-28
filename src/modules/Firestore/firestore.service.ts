import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';

@Injectable()
export class FirebaseService {
  private readonly logger = new Logger(FirebaseService.name);
  constructor(private readonly firebaseAdmin: FirebaseAdminService) {}

  //Adicionar um documento

  async addDocument<T extends object>(
    collection: string,
    data: T,
  ): Promise<{ id: string }> {
    try {
      this.logger.log(`Adicionando documento na coleção ${collection}`);
      const docRef = await this.firebaseAdmin
        .getFirebase()
        .collection(collection)
        .add(data);
      return { id: docRef.id };
    } catch (error) {
      this.logger.error(`Erro ao adicionar docmento:${error}`);
      throw error;
    }
  }

  // Busca um documento especifico
  async getDocument<T>(collection: string, id: string): Promise<T> {
    try {
      const snapshot = await this.firebaseAdmin
        .getFirebase()
        .collection(collection)
        .doc(id)
        .get();
      if (!snapshot.exists) {
        this.logger.warn(`Documento não encontrado: [${collection} ${id}]`);
        throw new NotFoundException(
          `Documento ${id} não encontrado em ${collection}`,
        );
      }
      const data = snapshot.data();
      return { id: snapshot.id, ...data } as T;
    } catch (error) {
      this.logger.log(`Erro ao busca docuemnto:${error}`);
      throw error;
    }
  }

  //Atulizar um documento existente

  async updateDocument<T extends object>(
    collection: string,
    id: string,
    data: Partial<T>,
  ): Promise<void> {
    try {
      await this.firebaseAdmin
        .getFirebase()
        .collection(collection)
        .doc(id)
        .update(data);
      this.logger.log(`Documento atualizado:[${collection} ${id}]`);
    } catch (error) {
      this.logger.error(`Erro ao atualizar documento:${error}`);
      throw error;
    }
  }

  //Remove um documento da coleção

  async deleteDocument(collection: string, id: string): Promise<void> {
    try {
      await this.firebaseAdmin
        .getFirebase()
        .collection(collection)
        .doc(id)
        .delete();
      this.logger.log(`Documento removido:[${collection} ${id}]`);
    } catch (error) {
      this.logger.error(`Erro ao remover documento: ${error}`);
      throw error;
    }
  }

  //Lista todos os documentos da coleção, com paginação opcional

  async getAllDocuments(
    collection: string,
    limit = 20,
    startAfter?: string,
  ): Promise<any[]> {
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
    } catch (error) {
      this.logger.error(`Erro ao lista documento: ${error}`);
      throw error;
    }
  }
}
