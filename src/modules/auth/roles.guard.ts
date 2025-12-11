import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, Role } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles =
      this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
        context.getHandler(),
        context.getClass(),
      ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<any>();
    const user = request.user;
console.log('RoleGuard user=>', user , 'requiredRoles>', requiredRoles)
    if (!user || !user.role) {
      throw new ForbiddenException('Usuário sem role definido');
    }

    if (!requiredRoles.includes(user.role)) {
      throw new ForbiddenException('Acesso negado para esta role');
    }

    return true;
  }
}
