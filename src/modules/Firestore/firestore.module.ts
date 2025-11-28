import { Module } from '@nestjs/common';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';

@Module({
  providers: [
    {
      provide: 'FIRESTORE',
      useFactory: (firebaseAdmin: FirebaseAdminService) => {
        return firebaseAdmin.getFirebase();
      },
      inject: [FirebaseAdminService],
    },
  ],
  exports: ['FIRESTORE'],
})
export class FirestoreModule {}
