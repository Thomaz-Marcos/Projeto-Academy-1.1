import { Controller,Patch,Param,Body,UseGuards,Req,ForbiddenException,HttpStatus,HttpCode } from "@nestjs/common";
import { ApiBearerAuth,ApiTags,ApiOperation,ApiResponse } from "@nestjs/swagger";
import { atuaUserDto } from "./dto/atuaUser.dto";
import { FirebaseAuthGuard } from "../auth/firestore-auth.guard";
import { UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('Users')
export class UsersController{
    constructor(private readonly usersService:UsersService){}

@Patch(':targetUid')
@UseGuards(FirebaseAuthGuard)
@HttpCode(HttpStatus.OK)
@ApiOperation({
    summary:'Atualizar perfil de usuario',
    description:'Permite que um usuario atualize seus proprios dados ou que o Admin atualizer qualque usuario.',
})
@ApiResponse({status:200,description:'Usúario atualizado com sucesso'})
@ApiResponse({status:403,description:'Sem permissão para altera esse usúario'})

@ApiResponse({status:400,description:'Dados inválidos'})

async atulizarUsuario(@Param('targetUid') targetUid:string,@Body() data:atuaUserDto,@Req() req:any){
    const request = req.user;

    const isOwner = request.uid === targetUid;
    const isAdmin = request.role === 'ADMIN';

    if(!isOwner && !isAdmin){
        throw new ForbiddenException({statusCode:403,
            message:'Você não tem permissão para alterar os dados de outro usúario.',
            error:'Forbidden'});
    }

    return this.usersService.updateUser(targetUid,data);
}
}
