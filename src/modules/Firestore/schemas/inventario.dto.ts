import { Transform } from 'class-transformer';
import { IsString, IsNumber, Min, IsOptional } from 'class-validator';

export class InventarioDto {
  @IsString({ message: 'O nome deve ser um texto valido' })
  nome: string;

  @Transform(({ value }) => Number(value))
  @IsNumber({}, { message: 'A quantidade deve ser um número' })
  @Min(0, { message: 'A quantidade não pode ser negativa' })
  quantidade: number;

  @IsOptional()
  @IsString({ message: 'A localização deve ser um texto' })
  localizacao: string;
}
