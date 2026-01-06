import { IsString, IsOptional, IsNumber, IsBoolean, IsNotEmpty } from 'class-validator';

export class createCoursesDto {
  @IsString()
  @IsNotEmpty()
  titulo: string;

  @IsString()
  @IsOptional()
  descrição: string;  // 


  @IsBoolean()
  @IsOptional()
  published?: boolean = true;

  @IsNumber()
  @IsOptional()
  totalAulas?: number;

  @IsString()
  @IsNotEmpty()
  Materia: string;

  // ✅ ADICIONE:
  @IsBoolean()
  @IsOptional()
  deleted?: boolean = false;
}
