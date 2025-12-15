
import { IsString, IsOptional,IsNumber } from "class-validator";

export class ResponderAtividadeDto {
  @IsString({ message: 'resposta do Aluno deve ser um texto' })
  respostaAluno: string;

  @IsOptional()
  @IsNumber({}, { message: 'tempoGastoSegundos deve ser numérico' })
  tempoGastoSegundos?: number;
}
