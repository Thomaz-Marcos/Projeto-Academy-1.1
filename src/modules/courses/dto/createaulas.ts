import { IsString, IsNumber, IsOptional } from 'class-validator';

export type AulasType = 'PDF' | 'Video_Gravado' | 'LIVE';

export class createAulasDto {
  @IsString()
  titulo: string;

  @IsString()
  descrição: string;

  @IsNumber()
  ordem: number;

  @IsString()
  tipo: AulasType;

  @IsOptional()
  @IsString()
  pdfUrl?: string;

  @IsOptional()
  @IsString()
  videoUrl?: string;

  @IsOptional()
  @IsString()
  liveUrl?: string;

  @IsOptional()
  liveStarsAt?: Date;

  @IsOptional()
  liveEndAt?: Date;
}
