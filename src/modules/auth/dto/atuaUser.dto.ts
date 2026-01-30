import { IsEmail, IsString, MinLength, IsOptional, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiPropertyOptional({
    description: 'Novo nome de exibição',
    example: 'Lula da Silva',
  })
  @IsOptional() 
  @IsString()
  @MinLength(3)
  displayName?: string;

  @ApiPropertyOptional({
    description: 'Novo email (desloga o usuário e exige nova verificação)',
    example: 'novo.email@gmail.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'Nova senha (mínimo 6 caracteres)',
    example: '1234567',
  })
  @IsOptional()
  @IsString()
  @MinLength(6)
  @MaxLength(128)
  password?: string;
}
