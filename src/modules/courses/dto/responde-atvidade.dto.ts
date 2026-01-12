import { IsString, IsOptional, IsNumber, IsNotEmpty } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ResponderAtividadeDto {
  @ApiProperty({
    description: 'O texto ou valor da resposta enviada pelo aluno. Se for Quiz, deve ser o valor da alternativa escolhida.',
    example: 'O padrão Singleton garante uma única instância da classe.',
  })
  @IsString({ message: 'Resposta do Aluno deve ser um texto' })
  @IsNotEmpty()
  respostaAluno: string;

  @ApiPropertyOptional({
    description: 'Tempo em segundos que o aluno levou para responder (útil para métricas de engajamento)',
    example: 120,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber({}, { message: 'tempoGastoSegundos deve ser numérico' })
  tempoGastoSegundos?: number;
}
