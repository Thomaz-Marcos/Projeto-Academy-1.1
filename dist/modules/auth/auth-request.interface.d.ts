import { Request } from 'express';
import { Role } from './roles.decorator';
export interface AuthRequest extends Request {
    user: {
        uid: string;
        email: string;
        role: Role;
    };
}
