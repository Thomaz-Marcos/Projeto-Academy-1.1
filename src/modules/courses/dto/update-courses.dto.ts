import { PartialType } from '@nestjs/mapped-types';
import { createCoursesDto } from './create-courses.dto';


export class UpdateCoursesDto extends PartialType(createCoursesDto) {}
