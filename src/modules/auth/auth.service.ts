import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { DecodedIdToken } from 'firebase-admin/auth';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';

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
}
