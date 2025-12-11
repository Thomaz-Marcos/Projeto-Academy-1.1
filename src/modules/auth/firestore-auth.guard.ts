import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { DecodedIdToken } from 'firebase-admin/auth';
import { IS_PUBLIC_KEY } from './public.decorator';
import { Reflector } from '@nestjs/core';

// Guarda para proteger rota, validando token JWT firebase no header Authorization
@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  private readonly logger = new Logger(FirebaseAuthGuard.name);

  constructor(
    private readonly authService: AuthService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 1) libera rotas com @Public()
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    // 2) valida token normalmente
    const request = context.switchToHttp().getRequest<any>();

    console.log('>>> FirebaseAuthGuard chamado');
    this.logger.debug('Headers recebidos: ' + JSON.stringify(request.headers));

    const rawHeader =
      request.headers['authorization'] ||
      request.headers['valor'];

    this.logger.debug('Authorization recebido: ' + rawHeader);

    if (!rawHeader) {
      this.logger.warn('Tentativa sem header de autorização');
      throw new UnauthorizedException('Token não informado');
    }

    const parts = rawHeader.split(' ');
    const token = parts[1];

    if (!token) {
      this.logger.warn('Header Authorization mal formatado');
      throw new UnauthorizedException('Formato do token inválido');
    }

    try {
      const user = await this.authService.validateToken(token);

      request.user = {
        uid: user.uid,
        email: user.email,
        role: (user as any).role || 'Estudante',
      };

      this.logger.log(
        `Autenticação bem-sucedida para UID:${user.uid}, role:${(user as any).role}`,
      );
      return true;
    } catch (error) {
      this.logger.warn('Token inválido ou expirado');
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }
}
