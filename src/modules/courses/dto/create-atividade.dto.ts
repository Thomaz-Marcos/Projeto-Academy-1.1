import {
  IsString,
  IsOptional,
  IsNumber,
  IsIn,
  Min,
  IsArray,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type AtividadeTipo = 'Quiz' | 'ExercicioTexto' | 'Upload';

export class CreateAtividadeDto {
  @ApiProperty({
    description: 'Título curto da atividade',
    example: 'Quiz sobre Decorators',
  })
  @IsString()
  @IsNotEmpty()
  titulo: string;

   @ApiProperty({
    example:'Atividade-de-Decorators',
    description:'ID personalizado para o curso(sem espaço). Se for vazio, vai ser gerado um automatico(ex:jamplnPg).'
  })

  @IsString()
  @IsOptional()
  slung?:string;
  
  @ApiProperty({
    description: 'Descrição detalhada do que o aluno deve fazer',
    example: 'Responda as questões abaixo para testar seu conhecimento sobre Class Validators.',
  })
  @IsString()
  descrição: string;

  @ApiProperty({
    description: 'Tipo da atividade, define o comportamento da interface',
    enum: ['Quiz', 'ExercicioTexto', 'Upload'],
    example: 'Quiz',
  })
  @IsString()
  @IsIn(['Quiz', 'ExercicioTexto', 'Upload'])
  tipo: AtividadeTipo;

  @ApiProperty({
    description: 'Pontos máximos que essa atividade vale (ex: 10, 100)',
    example: 10,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  pontuacaoMaxima: number;

  @ApiProperty({
    description: 'Ordem de exibição na lista de aulas/atividades',
    example: 1,
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  ordem: number;

  @ApiPropertyOptional({
    description: 'Data limite para entrega (formato ISO 8601)',
    example: '2026-02-20T23:59:00Z',
  })
  @IsOptional()
  @IsString()
  datalimite?: string; // ISO string

  // Detalhes da atividade
  @ApiPropertyOptional({
    description: 'Enunciado da questão (para Exercício Texto ou Quiz)',
    example: 'Qual decorator usamos para validar se um campo é string?',
  })
  @IsOptional()
  @IsString()
  enunciado?: string;

  // Para Quiz (múltipla escolha)
  @ApiPropertyOptional({
    description: 'Lista de alternativas (apenas para tipo Quiz)',
    type: [String],
    example: ['@IsNumber()', '@IsString()', '@IsBoolean()'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  opcoes?: string[]; // alternativas

  @ApiPropertyOptional({
    description: 'A resposta correta exata (deve ser igual a uma das opções)',
    example: '@IsString()',
  })
  @IsOptional()
  @IsString()
  respostaCorreta?: string; // valor da opção correta

  @ApiPropertyOptional({
    description: 'Peso dessa atividade na média final (ex: 0.5 para 50%)',
    example: 1,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  pesoNaNota?: number;
}

export class UpdateAtividadeDto {
  @ApiPropertyOptional({
    description: 'Título curto da atividade',
    example: 'Quiz sobre Decorators (Revisado)',
  })
  @IsOptional()
  @IsString()
  titulo?: string;

  @ApiPropertyOptional({
    description: 'Descrição detalhada',
    example: 'Nova descrição atualizada.',
  })
  @IsOptional()
  @IsString()
  descrição?: string;

  @ApiPropertyOptional({
    description: 'Tipo da atividade',
    enum: ['Quiz', 'ExercicioTexto', 'Upload'],
    example: 'Quiz',
  })
  @IsOptional()
  @IsString()
  @IsIn(['Quiz', 'ExercicioTexto', 'Upload'])
  tipo?: AtividadeTipo;

  @ApiPropertyOptional({
    description: 'Pontuação máxima',
    example: 20,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  pontuacaoMaxima?: number;

  @ApiPropertyOptional({
    description: 'Ordem de exibição',
    example: 2,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  ordem?: number;

  @ApiPropertyOptional({
    description: 'Data limite (ISO)',
    example: '2026-03-01T23:59:00Z',
  })
  @IsOptional()
  @IsString()
  datalimite?: string;

  @ApiPropertyOptional({
    description: 'Enunciado da questão',
    example: 'Pergunta atualizada?',
  })
  @IsOptional()
  @IsString()
  enunciado?: string;

  @ApiPropertyOptional({
    description: 'Lista de alternativas atualizada',
    type: [String],
    example: ['A', 'B', 'C'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  opcoes?: string[];

  @ApiPropertyOptional({
    description: 'Nova resposta correta',
    example: 'A',
  })
  @IsOptional()
  @IsString()
  respostaCorreta?: string;

  @ApiPropertyOptional({
    description: 'Peso na nota final',
    example: 0.5,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  pesoNaNota?: number;
}
