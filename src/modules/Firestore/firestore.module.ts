import { Module } from '@nestjs/common';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { FirebaseAdminModule } from '../firebase-admin/firebase-admin.module';
import { FirestoreController } from './firestore.controller';
import { FirebaseService } from './firestore.service';

@Module({
  imports:[FirebaseAdminModule],
  controllers:[FirestoreController],
  providers: [FirebaseService,
    {
      provide: 'FIRESTORE',
      useFactory: (firebaseAdmin: FirebaseAdminService) => {
        return firebaseAdmin.getFirebase();
      },
      inject: [FirebaseAdminService],
    },
  ],
  exports: ['FIRESTORE', FirebaseService],
})
export class FirestoreModule {}
