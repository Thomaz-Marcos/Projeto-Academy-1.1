import { Transform } from 'class-transformer';
import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CursoDto {
  @IsString({ message: 'O titulo deve ser uma string.' })
  titulo: string;

  @IsOptional()
  @IsString({ message: 'A descrição deve ser uma string.' })
  descrição: string;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber({}, { message: 'A carga horária deve ser um número.' })
  cargaHoraria?: number;
}
