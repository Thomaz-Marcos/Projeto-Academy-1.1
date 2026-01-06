import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { IS_PUBLIC_KEY } from './public.decorator';
import { Reflector } from '@nestjs/core';
import { Role } from './roles.decorator';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  private readonly logger = new Logger(FirebaseAuthGuard.name);

  constructor(
    private readonly authService: AuthService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 1) Libera rotas públicas
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    // 2) Validação do Token
    const request = context.switchToHttp().getRequest<any>();
    
    // ... (Log de headers omitido para brevidade, pode manter o seu) ...

    const rawHeader = request.headers['authorization'];
    if (!rawHeader) throw new UnauthorizedException('Token não informado');

    const parts = rawHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') { // Validação extra recomendada
       throw new UnauthorizedException('Formato do token inválido (Use: Bearer <token>)');
    }
    const token = parts[1];

    try {
      const decodedToken = await this.authService.validateToken(token);

  
      const firebaseRole = (decodedToken as any).role;
      
      // Define um fallback seguro e força a tipagem 'as Role'
      const finalRole: Role = firebaseRole || 'Estudante'; 

      request.user = {
        uid: decodedToken.uid,
        email: decodedToken.email,
        role: finalRole,
      };

      this.logger.log(`Auth OK: UID=${decodedToken.uid}, Role=${finalRole}`);
      return true;
    } catch (error) {
      this.logger.warn(`Auth Falhou: ${error.message}`);
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }
}
