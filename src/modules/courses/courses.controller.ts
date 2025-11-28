import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Req,
  Patch,
  Param,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { FirebaseAuthGuard } from '../auth/firestore-auth.guard';
import { Request } from 'express';
import { createCoursesDto } from './dto/create-courses.dto';
import { UpdateCoursesDto } from './dto/update-courses.dto';

interface AuthRequest extends Request {
  user: { uid: string; [key: string]: any };
}

@Controller('courses')
@UseGuards(FirebaseAuthGuard) // vai protege as rotas de cursos
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get('Meus')
  async getMyCourses(@Req() req: AuthRequest) {
    const user = req.user; // Função vem do FirabaseAuthGuard
    return this.coursesService.getCoursesByuser(user.uid);
  }

  @Post()
  async create(@Req() req: AuthRequest, @Body() body: createCoursesDto) {
    const user = req.user;
    return this.coursesService.createCourses(user.uid, body);
  }

  @Patch(':id')
  async update(
    @Req() req: AuthRequest,
    @Param('id') id: string,
    @Body() Body: UpdateCoursesDto,
  ) {
    const user = req.user;
    return this.coursesService.updateCourses(id, user.uid, Body);
  }
}
