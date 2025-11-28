import { IsString, IsDateString, IsBoolean, IsNotEmpty } from 'class-validator';
import { Transform } from 'class-transformer';

export class AssinaturaDto {
  @IsNotEmpty()
  @IsString()
  usuarioId: string;

  @IsNotEmpty()
  @IsDateString()
  dataInicio: string;

  @IsNotEmpty()
  @IsDateString()
  dataFim: string;

  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  ativa: boolean;
}
