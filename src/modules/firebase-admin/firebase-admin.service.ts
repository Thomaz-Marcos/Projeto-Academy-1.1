import { Injectable, Logger } from '@nestjs/common';
import * as admin from 'firebase-admin';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';
import { createUserDto } from '../auth/dto/create-user.dto';
import { getAuth, UserRecord  } from 'firebase-admin/auth';
import { getMessaging } from 'firebase-admin/messaging';

dotenv.config();

const serviceAccountPath = path.join(__dirname,'..','..','..','firebase-service-account.json');
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath,'utf8'));

@Injectable()
export class FirebaseAdminService {
  
    private readonly logger = new Logger(FirebaseAdminService.name);
  
    constructor() {
      if (!admin.apps.length) {
        admin.initializeApp({
          credential: admin.credential.cert(
            serviceAccount as admin.ServiceAccount,
          ),
          storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
        });
        this.logger.log('Firebase Admin SDK inicializado');
      }
    }
    getFirestore(){
      return admin.firestore();
    }
    getFirebase(){
    return admin.firestore();
  }

  getAuth(){
    return admin.auth();
  }

     // Função do  Firebase Admin SDK  para enviar mensagens Firebase Cloud Messaging (FCM)
    get messaging(){
      return getMessaging
    }
 
  async getUserByUid(uid: string): Promise<UserRecord> {
    const userRecord = await getAuth().getUser(uid);
    return userRecord;
  }
  async verifyIdToken(token: string) {
    const decoded = await admin.auth().verifyIdToken(token,true);
    console.log(`DECODED TOKEN =>`, decoded);
    return decoded;
  }

async setUserRole(uid: string, role: 'Estudante' | 'Instrutor' | 'ADMIN'){
  await getAuth().setCustomUserClaims(uid, { role});
}

async deleteUser(uid : string){
  await admin.auth().deleteUser(uid);
}

  async revogarTokensRefresh(uid: string) {
    this.logger.log(` Revogando tokens refresh do usuário: ${uid}`);
    await this.getAuth().revokeRefreshTokens(uid);
    this.logger.log(` Tokens revogados para ${uid}`);
  }

async createUser(data: createUserDto){
  try{
    const userRecord = await admin.auth().createUser({
      email: data.email,
      password: data.password,
      displayName: data.displayName,
    });
    this.logger.log(`Usuario criado no Academia Everest: ${userRecord.uid}`);
    return userRecord;
  }catch( error){
    this.logger.log(`Erro ao cria Usuario no  Academia Everest `,error as any);
    throw error;
    }
  }
}
