import { atuaUserDto } from "../auth/dto/atuaUser.dto";
import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    atulizarUsuario(targetUid: string, data: atuaUserDto, req: any): Promise<{
        success: boolean;
        message: string;
        requireLogin: boolean;
    }>;
}
