import {
  IsString,
  IsOptional,
  IsNumber,
  IsIn,
  Min,
  IsArray,
} from 'class-validator';

export type AtividadeTipo = 'Quiz' | 'ExercicioTexto' | 'Upload';

export class CreateAtividadeDto {
  @IsString()
  titulo: string;

  @IsString()
  descrição: string;

  @IsString()
  @IsIn(['Quiz', 'ExercicioTexto', 'Upload'])
  tipo: AtividadeTipo;

  @IsNumber()
  @Min(0)
  pontuacaoMaxima: number;

  @IsNumber()
  @Min(1)
  ordem: number;

  @IsOptional()
  @IsString()
  datalimite?: string; // ISO string

  // Detalhes da atividade
  @IsOptional()
  @IsString()
  enunciado?: string;

  // Para Quiz (múltipla escolha)
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  opcoes?: string[]; // alternativas

  @IsOptional()
  @IsString()
  respostaCorreta?: string; // valor da opção correta

  @IsOptional()
  @IsNumber()
  @Min(0)
  pesoNaNota?: number;
}

export class UpdateAtividadeDto {
  @IsOptional()
  @IsString()
  titulo?: string;

  @IsOptional()
  @IsString()
  descrição?: string;

  @IsOptional()
  @IsString()
  @IsIn(['Quiz', 'ExercicioTexto', 'Upload'])
  tipo?: AtividadeTipo;

  @IsOptional()
  @IsNumber()
  @Min(0)
  pontuacaoMaxima?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  ordem?: number;

  @IsOptional()
  @IsString()
  datalimite?: string;

  @IsOptional()
  @IsString()
  enunciado?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  opcoes?: string[];

  @IsOptional()
  @IsString()
  respostaCorreta?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  pesoNaNota?: number;
}
