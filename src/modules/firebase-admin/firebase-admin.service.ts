import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as admin from 'firebase-admin';
import * as dotenv from 'dotenv';
import { createUserDto } from '../auth/dto/create-user.dto';
import { getAuth, UserRecord } from 'firebase-admin/auth';
import { getMessaging } from 'firebase-admin/messaging';

dotenv.config();

@Injectable()
export class FirebaseAdminService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseAdminService.name);

  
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
    return getMessaging();
  }

  async getUserByUid(uid: string): Promise<UserRecord> {
    const userRecord = await this.getAuth().getUser(uid); 
    return userRecord;
  }

  async verifyIdToken(token: string) {
    const decoded = await this.getAuth().verifyIdToken(token, true);
   
    return decoded;
  }

  async setUserRole(uid: string, role: 'Estudante' | 'Instrutor' | 'ADMIN') {
    await this.getAuth().setCustomUserClaims(uid, { role });
  }

  async deleteUser(uid: string) {
    await this.getAuth().deleteUser(uid);
  }

  async revogarTokensRefresh(uid: string) {
    this.logger.log(`Revogando tokens refresh do usuário: ${uid}`);
    await this.getAuth().revokeRefreshTokens(uid);
    this.logger.log(`Tokens revogados para ${uid}`);
  }

  async createUser(data: createUserDto) {
    try {
      const userRecord = await this.getAuth().createUser({
        email: data.email,
        password: data.password,
        displayName: data.displayName,
      });
      this.logger.log(`Usuario criado no Academia Everest: ${userRecord.uid}`);
      return userRecord;
    } catch (error) {
      this.logger.error(`Erro ao criar Usuario no Academia Everest`, error); // Use .error para erros
      throw error;
    }
  }
}
