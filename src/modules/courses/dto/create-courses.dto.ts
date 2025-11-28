import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsDateString,
} from 'class-validator';

export class createCoursesDto {
  @IsString()
  title: string;

  @IsString()
  @IsDateString()
  description?: string;

  @IsNumber()
  @IsOptional()
  price: number;

  @IsBoolean()
  @IsOptional()
  published?: boolean;
}
