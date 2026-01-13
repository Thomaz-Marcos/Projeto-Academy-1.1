import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service'; 
import { atuaUserDto } from './dto/atuaUser.dto';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  private firestore;

  constructor(
    private readonly firebaseAdminService: FirebaseAdminService,
  ) {
    // Pega apenas o Firestore aqui. O Auth pegaremos na hora de usar.
    this.firestore = this.firebaseAdminService.getFirebase();
  }

  async updateUser(uid: string, data: atuaUserDto) {
    this.logger.log(`🔄 Iniciando update do usuário ${uid}...`);

    try {
      // 1. Prepara o objeto de atualização
      const updateData: any = {};
    
      // Verifica cada campo do DTO 'data'
      if (data.displayName) updateData.displayName = data.displayName;
      
      if (data.email) {
          updateData.email = data.email;
          updateData.emailVerified = false;
      }
      
      if (data.password) {
          updateData.password = data.password;
      }

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException('Nenhum dado enviado.');
      }

      // 2. Chama o método que criamos no Passo 1
      const userRecord = await this.firebaseAdminService.getAuth().updateUser(uid, updateData);

      // 3. Atualiza Firestore se necessário
      //if (data.displayName) {
        //await this.firestore.collection('users').doc(uid).set(
        //  { displayName: data.displayName }, 
        //  { merge: true }
       // );
     // }

      // 4. Segurança: Revoga tokens se mudou a senha
      if (data.password) {
        await this.firebaseAdminService.getAuth().revokeRefreshTokens(uid);
      }

      return {
        success: true,
        message: 'Perfil atualizado.',
        requireLogin: !!data.password 
      };

    } catch (error) {
       this.logger.error(`Erro ao atualizar: ${error.message}`);
       throw error;
    }
  }
}
