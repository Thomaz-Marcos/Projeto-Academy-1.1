import { 
  IsString, 
  IsOptional, 
  IsNumber, 
  IsIn, 
  Min, 
  IsArray, 
  IsDateString,
  IsUUID 
} from "class-validator";

export type TipoQuestaoProva = 'multipla_escolha' | 'verdadeiro_falso' | 'Dissertativa';

// -----------------------------------------------------
// CRIAR PROVA
// -----------------------------------------------------
export class CreateProvaDto {
  @IsString()
  titulo: string;
  
  @IsString()
  descricao: string; // 

  @IsDateString() //
  dataInicio: string;

  @IsDateString()
  dataFim: string;

  @IsNumber()
  @Min(1)
  tempoMinutos: number;

  @IsNumber()
  @Min(0)
  pontuacaoMaxima: number; // Removido acento

  @IsNumber()
  @Min(1)
  ordem: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  pesoNaNota?: number;

  @IsOptional()
  @IsString()
  requisitoAulaId?: string; 
}
export class CreateQuestaoProvaDto {
  @IsString()
  enunciado: string;

  @IsString()
  @IsIn(['multipla_escolha', 'verdadeiro_falso', 'Dissertativa'])
  tipo: TipoQuestaoProva;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  opcoes?: string[];

  @IsOptional()
  @IsString()
  respostaCorreta?: string;

  @IsNumber()
  @Min(0)
  pontuacaoMaxima: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  pesoNaNota?: number;
}

export class UpdateProvaDto {
  @IsOptional()
  @IsString()
  titulo?: string;

  @IsOptional()
  @IsString()
  descricao?: string;

  @IsOptional()
  @IsDateString()
  dataInicio?: string;

  @IsOptional()
  @IsDateString()
  dataFim?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  tempoMinutos?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  pontuacaoMaxima?: number;

  @IsOptional()
  @IsString()
  requisitoAulaId?: string;
}
