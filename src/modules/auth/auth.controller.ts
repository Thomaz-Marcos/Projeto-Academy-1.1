import { Controller, Post, Body, UseGuards, Req, Patch, HttpCode, ForbiddenException, Param, HttpStatus, Delete } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ValidateTokenDto } from './dto/validate-token-dto';
import { createUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { Public } from './public.decorator';
import { FirebaseAuthGuard } from './firestore-auth.guard';
import { Request } from '@nestjs/common';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { atuaUserDto } from './dto/atuaUser.dto';

@Controller('Auth')
export class AuthController {
  constructor(private readonly authService: AuthService,
    private readonly firebaseAdminService : FirebaseAdminService,
  ) {}
  // Endpoint para validar um token manualmente

  @Post('validate')
  async validate(@Body() Body: ValidateTokenDto) {
    return await this.authService.validateToken(Body.token);
  }

@Public()
@Post('signup')
async signup(@Body() body:createUserDto){
  return this.authService.createUser(body);
}
@Public()
@Post('Login')
async LoginDto(@Body() body: LoginDto){
  return this.authService.login(body);
}


@UseGuards(FirebaseAuthGuard)
@Post('me/fcm-token')
async registerFcmToken(
  @Req() req:Request & {user:{uid:string; email:string; role: string}},@Body() body:{token:string},
){ 
  const user = req.user;
  const firestore = this.firebaseAdminService.getFirebase();

  await firestore.collection('UserNotificationTokens').doc(user.uid).set({
    token: body.token,
    updatedAt : new Date(),
  },{merge: true}
);
return{ok:true}

}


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

    return this.authService.updateUser(targetUid,data);
}

@Delete('Conta')
@UseGuards(FirebaseAuthGuard)
@ApiBearerAuth()
@ApiOperation({summary:'Excluir minha propria conta'})
async deletarMinhConta(@Req() req:any){
  const userUid = req.user.uid;
  return this.authService.deleteUserAccount(userUid);
}



}
