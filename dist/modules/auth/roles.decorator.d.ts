export declare const ROLES_KEY = "roles";
export type Role = 'Estudante' | 'Instrutor' | 'ADMIN';
export declare const roles: (...roles: Role[]) => import("@nestjs/common").CustomDecorator<string>;
