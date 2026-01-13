import { IsString, IsOptional, IsNumber, IsBoolean, IsNotEmpty } from 'class-validator';
import { ApiProperty,ApiPropertyOptional } from '@nestjs/swagger';

export class createCoursesDto {
@ApiProperty({
  description:'O titulo princiapal do curso',
  example:'Curso de Programação',
})
  @IsString()
  @IsNotEmpty()
  titulo: string;

  @ApiProperty({
    example:'Curso-Programação-1 ou Programação-em-HTML',
    description:'ID personalizado para o curso(sem espaço). Se for vazio, vai ser gerado um automatico(ex:jamplnPg).'
  })
  @IsString()
  @IsOptional()
  slung?:string;

  @ApiPropertyOptional({
    description:'Uma descricação detalhada sobre o conteudo do curso.',
    example:'Aprenda a cria site em HTML.',

  })
  @IsString()
  @IsOptional()
  descrição: string;  

  @ApiProperty({
    description: 'Define se o curso ja está visivel para os alunos.',
    default:true,
    example:true,
  })
  @IsBoolean()
  @IsOptional()
  published?: boolean = true;
  
  @ApiPropertyOptional({
    description:'Quantidade total de aulas prevista ou ja lançadas',
    example: 45,
  })
  @IsNumber()
  @IsOptional()
  totalAulas?: number;
  
  @ApiProperty({
    description: 'Nome da matéria ou categoria a qual o curso pertece',
    example:'Back-end'
  })
  
  @IsString()
  @IsNotEmpty()
  Materia: string;

  @ApiProperty({
    description:'Flag para soft delete(geralmente começa)',
    default:false,
    example:false,
  })
  @IsBoolean()
  @IsOptional()
  deleted?: boolean = false;
}
