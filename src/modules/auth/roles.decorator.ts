import { SetMetadata } from "@nestjs/common";

export const ROLES_KEY = 'roles';
export type Role = 'Estudante' | 'Instrutor' | 'ADMIN';

export const roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
