import { Controller, Get, Param, Logger } from '@nestjs/common';
import { CoursesService } from '../courses.service';
import { Public } from '../../auth/public.decorator';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Cursos - Público')
@Controller('cursos')
export class CoursesPublicController {
  private readonly logger = new Logger(CoursesPublicController.name);

  constructor(private readonly coursesService: CoursesService) {}

  @Get('Disponiveis')
  @Public() // Libera acesso sem login
  async getCursosDisponiveis() {
    return await this.coursesService.getAllPublished();
  }

  // Listar matérias
  @Get('materias/todas')
  @Public()
  async getmaterias() {
    return this.coursesService.getAllMaterias();
  }

  // Listar cursos de uma matéria específica
  @Get('materias/:materia')
  @Public()
  async getCursosPorMateria(@Param('materia') materia: string) {
    return this.coursesService.getCoursesByMateria(materia);
  }
}
