import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ValidateTokenDto } from './dto/validate-token-dto';
import { createUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { Public } from './public.decorator';

@Controller('Auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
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
}
