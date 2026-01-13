import {
  IsString,
  IsNumber,
  IsOptional,
  IsIn,
  IsNotEmpty,
  Min,
  IsDateString,
  IsUrl
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type conteudoTipo = 'PDF' | 'Video_Gravado' | 'LIVE';

export class createAulasDto {
  @ApiProperty({
    description: 'Título da aula',
    example: 'Introdução a Dragon Ball',
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  titulo: string;
  
  @ApiProperty({
    description: 'ID personalizado para ULR(opcional)',
    example:'Introdução-a-Dragon Ball',
    required:false
  })
  @IsString()
  @IsOptional()
  slung?:string

  
  @ApiProperty({
    description: 'Descrição do conteúdo abordado',
    example: 'Nesta aula vamos aprender sobre luta.',
  })
  @IsString()
  @IsNotEmpty()
  descrição: string;

  @ApiProperty({
    description: 'Número sequencial da aula no módulo',
    example: 1,
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  ordem: number;

  @ApiProperty({
    description: 'Tipo de conteúdo da aula',
    enum: ['PDF', 'Video_Gravado', 'LIVE'],
    example: 'Video_Gravado',
  })
  @IsString()
  @IsIn(['PDF', 'Video_Gravado', 'LIVE'])
  tipo: conteudoTipo;

  @ApiPropertyOptional({
    description: 'URL do arquivo PDF (Obrigatório se tipo for PDF)',
    example: 'https://storage.googleapis.com/meu-bucket/arquivo.pdf',
  })
  @IsOptional()
  @IsString()
  @IsUrl() // Valida se é uma URL real
  pdfUrl?: string;

  @ApiPropertyOptional({
    description: 'URL do vídeo (Vimeo/YouTube) (Obrigatório se tipo for Video_Gravado)',
    example: 'https://vimeo.com/123456789',
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  videoUrl?: string;

  @ApiPropertyOptional({
    description: 'Link da transmissão ao vivo (Obrigatório se tipo for LIVE)',
    example: 'https://youtube.com/live/xyz123',
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  liveUrl?: string;

  @ApiPropertyOptional({
    description: 'Data e hora de início da Live (ISO 8601)',
    example: '2026-01-20T19:00:00.000Z',
  })
  @IsOptional()
  @IsDateString() // Valida string ISO
  liveStartsAt?: Date; // Corrigido de liveStarsAt para liveStartsAt

  @ApiPropertyOptional({
    description: 'Data e hora prevista para o fim da Live',
    example: '2026-01-20T21:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  liveEndAt?: Date;
}
