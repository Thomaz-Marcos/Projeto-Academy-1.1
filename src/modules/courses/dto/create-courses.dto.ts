import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsNotEmpty,
} from 'class-validator';

export class createCoursesDto {
  @IsString()
  titulo: string;

  @IsString()

  descrição: string;

  @IsNumber()
  @IsOptional()
  price: number;

  @IsBoolean()
  @IsOptional()
  published?: boolean;

  @IsNumber()
  @IsOptional()
  totalAulas?: number;

  @IsString()
  @IsNotEmpty()
  Materia: string;
}
