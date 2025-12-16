import { IsString, IsOptional , IsNumber, IsIn, Min, IsArray, min } from "class-validator";


export class CreateProvaDto{
@IsString()
titulo : string;

@IsString()
descrição: string;

@IsString()
dataInicio:string;

@IsString()
dataFim:string;

@IsNumber()
@Min(1)
tempoMinutos:number;

@IsNumber()
@Min(0)
pontuaçãoMaxima:number;

@IsNumber()
@Min(1)
ordem :number;

@IsOptional()
@IsNumber()
@Min(1)
pesoNaNota? : number;

}


export type TipoQuestaoProva = | 'multipla_escolha' | 'verdadeiro_falso' | 'Dissertativa';

export class CreateQuestaoProvaDto {
 
@IsString()
enunciado: string;

@IsString()
@IsIn(['multipla_escolha','verdadeiro_falso','Dissertativa'])
tipo:TipoQuestaoProva

@IsOptional()
@IsArray()
@IsString({each:true})
opcoes?: string[];


@IsOptional()
@IsString()
respostaCorreta?: string;


@IsNumber()
@Min(0)
pontuaçãoMaxima:number;

@IsOptional()
@IsNumber()
@Min(0)
pesoNaNota?:number;
}
export class UpdateProvaDto {
  @IsOptional()
  @IsString()
  titulo?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  duracaoMinutos?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  pontuacaoMaxima?: number;
}