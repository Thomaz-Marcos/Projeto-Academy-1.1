import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

// DTO para setar papéis (Admin, Instrutor, Estudante)
export class SetRoleDto {
  @ApiProperty({
    description: 'O UID do usuário que terá o papel alterado',
    example: 'ZPJxoFgQfqcbK4AfjEupozcRyvm1',
  })
  @IsString()
  @IsNotEmpty()
  uid: string;
}

// DTO para mudar instrutor
export class ChangeInstructorDto {
  @ApiProperty({
    description: 'UID do novo professor responsável pelo curso',
    example: 'novo_professor_uid_123',
  })
  @IsString()
  @IsNotEmpty()
  novoInstrutorUid: string;
}

// DTO para renomear matéria
export class RenameMateriaDto {
  @ApiProperty({
    description: 'O novo nome para a matéria',
    example: 'Matemática Avançada',
  })
  @IsString()
  @IsNotEmpty()
  novoNome: string;
}
