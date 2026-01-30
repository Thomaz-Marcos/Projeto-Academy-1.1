import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Patch,
  HttpCode,
  ForbiddenException,
  Param,
  HttpStatus,
  Delete,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import type { Request } from 'express';  // Para typing melhor

import { AuthService } from './auth.service';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { ValidateTokenDto } from './dto/validate-token-dto';
import { createUserDto  } from './dto/create-user.dto';  
import { LoginDto } from './dto/login.dto';
import { UpdateUserDto } from './dto/atuaUser.dto';  
import { Public } from './public.decorator';
import { FirebaseAuthGuard } from './firestore-auth.guard';  

// Typing melhor para req.user (adicione em types/auth.interface.ts)
interface AuthUser {
  uid: string;
  email: string;
  role: string;
}
interface AuthRequest extends Request {
  user: AuthUser;
}

@ApiTags('auth')
@Controller('auth')  // Lowercase convenção
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly firebaseAdminService: FirebaseAdminService,
  ) {}

  @Post('validate')
  @ApiResponse({ status: 200, description: 'Token válido' })
  async validate(@Body() body: ValidateTokenDto) {  
    return this.authService.validateToken(body.token);
  }

  @Public()
  @Post('signup')
  @UsePipes(new ValidationPipe({ transform: true }))  
  @ApiResponse({ status: 201, description: 'Usuário criado' })
  async signup(@Body() body: createUserDto) {
    return this.authService.createUser(body);
  }

  @Public()
  @Post('login')
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiResponse({ status: 200, description: 'Login sucesso' })
  async login(@Body() body: LoginDto) {  
    return this.authService.login(body);
  }

  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  @Post('me/fcm-token')
  @ApiOperation({ summary: 'Registrar FCM token do usuário logado' })
  @ApiBody({ schema: { properties: { token: { type: 'string' } } } })
  async registerFcmToken(@Req() req: AuthRequest, @Body() body: { token: string }) {
    const { uid } = req.user;
    const firestore = this.firebaseAdminService.getFirebase();

    await firestore.collection('UserNotificationTokens').doc(uid).set(
      {
        token: body.token,
        updatedAt: new Date(), 
      },
      { merge: true }
    );
    return { ok: true };
  }

  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  @Patch(':targetUid')
  @UsePipes(new ValidationPipe({ whitelist:true,transform: true }))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Atualizar perfil de usuário',
    description: 'Usuário atualiza próprios dados ou Admin atualiza qualquer.',
  })
  @ApiResponse({ status: 200, description: 'Usuário atualizado' })
  @ApiResponse({ status: 403, description: 'Sem permissão' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  async atualizarUsuario(
    @Param('targetUid') targetUid: string,
    @Body() data: UpdateUserDto,
    @Req() req: AuthRequest
  ) {console.log('🔍 TARGET UID:', targetUid);
  console.log('🔍 REQUEST UID:', req.user.uid);
  console.log('🔍 DATA BODY:', JSON.stringify(data, null, 2));
    const { uid: requestUid, role } = req.user;
    const isOwner = requestUid === targetUid;
    const isAdmin = role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      throw new ForbiddenException({
        statusCode: 403,
        message: 'Você não tem permissão para alterar os dados de outro usuário.',
        error: 'Forbidden',
      });
    }

    return this.authService.updateUser(targetUid, data);
  }

  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  @Delete('conta') 
  @ApiOperation({ summary: 'Excluir minha própria conta' })
  @ApiResponse({ status: 200, description: 'Conta excluída' })
  async deletarMinhaConta(@Req() req: AuthRequest) {
    const { uid } = req.user;
    return this.authService.deleteUserAccount(uid);
  }
}
