import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ValidateTokenDto } from './dto/validate-token-dto';

@Controller('Auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  // Endpoint para validar um token manualmente

  @Post('validate')
  async validate(@Body() Body: ValidateTokenDto) {
    return await this.authService.validateToken(Body.token);
  }
}
