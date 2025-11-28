import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { DecodedIdToken } from 'firebase-admin/auth';

// Guarda para proteger rota, validando token JWT firebase no header Authorization
@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  private readonly logger = new Logger(FirebaseAuthGuard.name);

  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<{ headers: Record<string, string>; user?: DecodedIdToken }>();

    const authHeader = request.headers['authorization'];

    if (!authHeader) {
      this.logger.warn('Tentativa sem header de autorização');
      throw new UnauthorizedException('Token não informado');
    }

    const parts = authHeader.split(' ');
    const token = parts[1];

    if (!token) {
      this.logger.warn('Header Authorization mal formatado');
      throw new UnauthorizedException('Formato do token inválido');
    }

    try {
      const user = await this.authService.validateToken(token);

      request.user = user;

      this.logger.log(`Autenticação bem-sucedida para UID: ${user.uid}`);
      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      this.logger.warn('Token inválido ou expirado');
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }
}
