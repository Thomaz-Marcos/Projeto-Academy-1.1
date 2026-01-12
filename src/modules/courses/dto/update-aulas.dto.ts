import { PartialType } from '@nestjs/swagger'; 
import { createAulasDto } from './createaulas';

export class updateAulaDto extends PartialType(createAulasDto) {}
