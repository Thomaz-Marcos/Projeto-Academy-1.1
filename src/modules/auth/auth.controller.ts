import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ValidateTokenDto } from './dto/validate-token-dto';
import { createUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { Public } from './public.decorator';
import { FirebaseAuthGuard } from './firestore-auth.guard';
import { Request } from '@nestjs/common';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';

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
}
