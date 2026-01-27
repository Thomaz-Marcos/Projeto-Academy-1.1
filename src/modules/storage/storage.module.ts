import { Module } from '@nestjs/common';
import { StorageService } from './storage.service';
import { FirebaseAdminModule } from '../firebase-admin/firebase-admin.module'; 

@Module({
  imports: [FirebaseAdminModule], 
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
