import { Injectable, Logger } from '@nestjs/common';
import * as admin from 'firebase-admin';
import * as dotenv from 'dotenv';
import serviceAccount from '../../firebase-service-account.json';

dotenv.config();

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
  getFirebase() {
    return admin.firestore();
  }
  async verifyIdToken(token: string) {
    return admin.auth().verifyIdToken(token);
  }
}
