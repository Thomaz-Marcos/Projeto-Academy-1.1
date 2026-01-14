import { Injectable, UnauthorizedException, Logger, BadRequestException } from '@nestjs/common';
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
    uid : userRecord.uid,
    email: userRecord.email,
    displayName: userRecord.displayName,
    role: 'Estudante'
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
      idToken: json.idToken,
      refreshToken: json.refreshToken,
      expiresIn: json.expiresIn,
      localId:json.localId,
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
}
