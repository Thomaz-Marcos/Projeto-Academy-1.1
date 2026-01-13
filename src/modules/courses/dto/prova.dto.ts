import {
  IsString,
  IsOptional,
  IsNumber,
  IsIn,
  Min,
  IsArray,
  IsDateString,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type TipoQuestaoProva =
  | 'multipla_escolha'
  | 'verdadeiro_falso'
  | 'Dissertativa';

// -----------------------------------------------------
// CRIAR PROVA
// -----------------------------------------------------
export class CreateProvaDto {
  @ApiProperty({
    description: 'Título da prova',
    example: 'Avaliação Final de Backend',
  })
  @IsString()
  @IsNotEmpty()
  titulo: string;

  @ApiProperty({
    example:'Prova-FinalBackEnd',
    description:'ID personalizado para o curso(sem espaço). Se for vazio, vai ser gerado um automatico(ex:jamplnPg).'
  })

  @IsOptional()
  @IsString()
  slung:string;


  @ApiProperty({
    description: 'Instruções ou descrição do conteúdo cobrado',
    example: 'Prova cobrindo todos os módulos de NestJS e Firestore.',
  })
  @IsString()
  descricao: string;

  @ApiProperty({
    description: 'Data e hora que a prova abre para os alunos (ISO 8601)',
    example: '2026-06-01T08:00:00Z',
  })
  @IsDateString()
  dataInicio: string;

  @ApiProperty({
    description: 'Data e hora limite para entregar a prova',
    example: '2026-06-05T23:59:00Z',
  })
  @IsDateString()
  dataFim: string;

  @ApiProperty({
    description: 'Tempo limite para realizar a prova após iniciada (em minutos)',
    example: 120,
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  tempoMinutos: number;

  @ApiProperty({
    description: 'Nota máxima possível nessa prova (soma das questões)',
    example: 100,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  pontuacaoMaxima: number;

  @ApiProperty({
    description: 'Ordem de exibição na lista de conteúdos',
    example: 10,
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  ordem: number;

  @ApiPropertyOptional({
    description: 'Peso dessa prova na nota final do curso (ex: 2.0)',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  pesoNaNota?: number;

  @ApiPropertyOptional({
    description:
      'ID de uma aula que o aluno deve ter assistido antes de fazer a prova',
    example: 'aula_uuid_123',
  })
  @IsOptional()
  @IsString()
  requisitoAulaId?: string;
}

// -----------------------------------------------------
// CRIAR QUESTÃO
// -----------------------------------------------------
export class CreateQuestaoProvaDto {
  @ApiProperty({
    description: 'O texto da pergunta',
    example: 'Qual o decorator usado para injetar services no NestJS?',
  })
  @IsString()
  @IsNotEmpty()
  enunciado: string;

  @ApiProperty({
    description: 'Tipo da questão',
    enum: ['multipla_escolha', 'verdadeiro_falso', 'Dissertativa'],
    example: 'multipla_escolha',
  })
  @IsString()
  @IsIn(['multipla_escolha', 'verdadeiro_falso', 'Dissertativa'])
  tipo: TipoQuestaoProva;

  @ApiPropertyOptional({
    description: 'Opções de resposta (para múltipla escolha)',
    type: [String],
    example: ['@Injectable', '@Controller', '@Service'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  opcoes?: string[];

  @ApiPropertyOptional({
    description: 'Gabarito da questão (valor exato da opção correta)',
    example: '@Injectable',
  })
  @IsOptional()
  @IsString()
  respostaCorreta?: string;

  @ApiProperty({
    description: 'Quanto vale essa questão específica',
    example: 10,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  pontuacaoMaxima: number;

  @ApiPropertyOptional({
    description: 'Peso relativo da questão',
    example: 1,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  pesoNaNota?: number;
}

// -----------------------------------------------------
// ATUALIZAR PROVA
// -----------------------------------------------------
export class UpdateProvaDto {
  @ApiPropertyOptional({
    description: 'Novo título',
    example: 'Avaliação de Recuperação',
  })
  @IsOptional()
  @IsString()
  titulo?: string;

  @ApiPropertyOptional({
    description: 'Nova descrição',
    example: 'Descrição atualizada...',
  })
  @IsOptional()
  @IsString()
  descricao?: string;

  @ApiPropertyOptional({
    description: 'Nova data de início (ISO)',
    example: '2026-07-01T08:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  dataInicio?: string;

  @ApiPropertyOptional({
    description: 'Nova data de fim (ISO)',
    example: '2026-07-05T23:59:00Z',
  })
  @IsOptional()
  @IsDateString()
  dataFim?: string;

  @ApiPropertyOptional({
    description: 'Novo tempo limite (minutos)',
    example: 60,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  tempoMinutos?: number;

  @ApiPropertyOptional({
    description: 'Nova pontuação máxima',
    example: 50,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  pontuacaoMaxima?: number;

  @ApiPropertyOptional({
    description: 'Novo pré-requisito (ID da aula)',
    example: 'aula_uuid_456',
  })
  @IsOptional()
  @IsString()
  requisitoAulaId?: string;
}
