import { Injectable, UnauthorizedException, Logger, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { DecodedIdToken } from 'firebase-admin/auth';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { createUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { atuaUserDto } from './dto/atuaUser.dto';

interface FirebaseError {
  code?: string;
  stack?: string;
  errorInfo?: {
    code?: string;
    errorCode?: string;
  };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  firestore: any;

  constructor(private readonly firebaseAdminService: FirebaseAdminService) {}

  // Validatoken JWT do firebase e retorna usuario decodificado ou lança UnauthorizedException
  async validateToken(idToken: string): Promise<DecodedIdToken> {
    try {
      return await this.firebaseAdminService.verifyIdToken(idToken);
    } catch (err: unknown) {
      const error = err as FirebaseError;

      const code =
        error.code ||
        error.errorInfo?.code ||
        error.errorInfo?.errorCode ||
        'unknown';

      this.logger.error(`Token error code: ${code}`, error.stack);

      if (code === 'auth/id-token-expired') {
        throw new UnauthorizedException('Token expirado.');
      }

      if (code === 'auth/argument-error') {
        throw new UnauthorizedException('Token mal formatado ou inválido.');
      }

      throw new UnauthorizedException('Token inválido ou expirado.');
    }
  }


async createUser(data:createUserDto){
 const userRecord = await this.firebaseAdminService.createUser(data);

 await this.firebaseAdminService.setUserRole(userRecord.uid, 'Estudante')

  return{
    codigoSegurança : userRecord.uid,
    email: userRecord.email,
    nome: userRecord.displayName,
    cargo: 'Estudante'
    };
  }

async login(data:LoginDto){
  const apiKey = process.env.FIREBASE_API_KEY
  if(!apiKey){
    this.logger.error('FIREBASE_API_KEY NÃO CONFIGURADA NO .env');
    throw new UnauthorizedException('Configuração de autenticação inválida.')
  }

  const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=AIzaSyCY57arEp7iGiKpZgYnhKqUQAk6gXlcvBs`;


  const resp = await fetch(url,{
    method:'POST',
    headers:{'content-type':'application/json'},
    body:JSON.stringify({
      email:data.email,
      password: data.password,
      returnSecureToken: true,
    }),
  });



  if (!resp.ok){
    const err = await resp.json();
    this.logger.warn(`ERRO login Academia Everest:${JSON.stringify(err)}`);
    throw new UnauthorizedException('Credenciais Inválidas.');
    }


     const json = await resp.json();

     return {
      IDToken: json.idToken,
      refreshToken: json.refreshToken,
      TempoIn: json.expiresIn,
      IDdeUsuario:json.localId,
     };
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
     // ✅ CORREÇÃO: Acessando o Firestore explicitamente
  async deleteUserAccount(userUid: string,isAdminAction:boolean= false) {
    this.logger.log(`🗑️ Excluindo conta e anonimizando dados: ${userUid}`);
    
    //
    const firestore = this.firebaseAdminService.getFirestore(); 

    if (!firestore) {
      this.logger.error('CRÍTICO: Instância do Firestore não encontrada!');
      throw new InternalServerErrorException('Erro de conexão com o banco de dados.');
    }

    const batch = firestore.batch(); // Agora 'firestore' é garantido

    try {
      // 1. Busca todas as matrículas
      const matriculasSnap = await firestore.collectionGroup('alunos')
        .where('userUid', '==', userUid).where('deleted',"!=",true)
        .get();

      // 2. Anonimiza as matrículas
      matriculasSnap.docs.forEach((doc) => {
        batch.update(doc.ref, {
          deleted: true,
          deletedAt: new Date(),
          deleledBy:isAdminAction ? 'Admin' : 'USER',
          status: isAdminAction ? 'Banido' : 'Cancelado',
          userName: 'Usuário Excluído',
          userEmail: `excluido_${userUid.substring(0, 5)}@anonimo.com`,
        });
      });

      // 3. Apaga Token de Notificação
      const tokenRef = firestore.collection('UserNotificationTokens').doc(userUid);
      batch.delete(tokenRef);

      const comentariosSnap = await firestore.collectionGroup('Comentarios').where('userUid','==',userUid).get();
      comentariosSnap.docs.forEach((doc) =>{
        batch.update(doc.ref,{
          userName:'Usuário excluido',
          userEmail:'anomino@removido.com',
          userPhoto: null,
          deleted:true
        });
      });

      // 4. Commit
      await batch.commit();

      // 5. Apaga do Auth
      await this.firebaseAdminService.getAuth().deleteUser(userUid);

      return {
        success: true,
        message: 'Conta excluída permanentemente.'
      };

    } catch (error) {
      this.logger.error(`❌ Falha ao excluir conta ${userUid}:`, error);
      throw new InternalServerErrorException('Erro ao processar exclusão da conta.');
    }
  }

}

