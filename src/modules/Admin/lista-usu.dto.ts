import { IsOptional,IsString,IsNumber,Min,Max } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";

export class ListaUsuarioDto {  // ← Rename de ListaUsuaDTo
  @ApiPropertyOptional({ description: 'Limite (1-1000)', default: 20 })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(1000)
  limit = 20;

  @ApiPropertyOptional({ description: 'Page token', required: false })
  @IsOptional()
  @IsString()
  paginaToken?: string;
}