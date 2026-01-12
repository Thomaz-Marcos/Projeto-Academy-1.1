import { PartialType } from '@nestjs/swagger';
import { createCoursesDto } from './create-courses.dto';


export class UpdateCoursesDto extends PartialType(createCoursesDto) {}
