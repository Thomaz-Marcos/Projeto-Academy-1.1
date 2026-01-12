import { IsEmail, IsString, MinLength, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class createUserDto {
  @ApiProperty({
    description: 'Endereço de e-mail válido do usuário',
    example: 'aluno@exemplo.com',
  })
  @IsEmail({}, { message: 'Por favor, forneça um e-mail válido' })
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'Senha de acesso (mínimo de 6 caracteres)',
    example: 'SenhaForte123!',
    minLength: 6,
  })
  @IsString()
  @MinLength(6, { message: 'A senha deve ter no mínimo 6 caracteres' })
  password: string;

  @ApiProperty({
    description: 'Nome completo ou de exibição do usuário',
    example: 'João da Silva',
  })
  @IsString()
  @IsNotEmpty({ message: 'O nome de exibição é obrigatório' })
  displayName: string;
}
