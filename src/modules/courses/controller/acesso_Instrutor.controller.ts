import { Controller, Get, Post, Body, UseGuards, Req, Patch, Param, Delete, NotAcceptableException } from '@nestjs/common';
import { CoursesService } from '../courses.service';
import { FirebaseAuthGuard } from '../../auth/firestore-auth.guard';
import { RolesGuard } from '../../auth/roles.guard';
import { roles } from '../../auth/roles.decorator';
import { Request } from 'express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { createCoursesDto } from '../dto/create-courses.dto';
import { UpdateCoursesDto } from '../dto/update-courses.dto';
import { createAulasDto } from '../dto/createaulas';
import { updateAulaDto } from '../dto/update-aulas.dto';
import { CreateProvaDto, CreateQuestaoProvaDto, UpdateProvaDto } from '../dto/prova.dto';
import { CreateAtividadeDto, UpdateAtividadeDto } from '../dto/create-atividade.dto';

interface AuthRequest extends Request {
  user: { uid: string; role: string; [key: string]: any };
}

@ApiTags('Cursos - Instrutor/Admin')
@ApiBearerAuth()
@UseGuards(FirebaseAuthGuard, RolesGuard)
@roles('Instrutor', 'ADMIN') 
@Controller('instrutor/cursos') 
export class CoursesInstructorController {
  constructor(private readonly coursesService: CoursesService) {}

  // --- GESTÃO DE CURSOS ---
  @Post()
  async create(@Req() req: AuthRequest, @Body() body: createCoursesDto) {
    return this.coursesService.createCourses(req.user.uid, body);
  }
  @Patch(':id')
  async update(@Req() req: AuthRequest, @Param('id') id: string, @Body() body: UpdateCoursesDto) {
    return this.coursesService.updateCourses(id, req.user.uid, body, req.user.role as any);
  }
  @Delete(':id')
  async remove(@Req() req: AuthRequest, @Param('id') id: string) {
    return this.coursesService.deletaCourses(id, req.user.uid, req.user.role as any);
  }

  @Patch(':id/arquiva')
  async arquivaCourse(@Req() req: AuthRequest, @Param('id') id: string) {
    return this.coursesService.arquivaCourses(req.user.uid, id, req.user.role as any);
  }
  
   @Patch(':id/reativar')
  async reativaCourse(@Req() req: AuthRequest, @Param('id') id: string) {
    return this.coursesService.reativaCourse(id, req.user.uid, req.user.role as any);
  }

  // --- GESTÃO DE AULAS ---
  @Post(':id/aulas')
  async createAula(@Req() req: AuthRequest, @Param('id') courseId: string, @Body() body: createAulasDto) {
    return this.coursesService.createAulas(req.user.uid,req.user.role as any,courseId,body);
  }

  @Delete(':courseId/aulas/:aulaId')
  async deleteAula(@Req() req:AuthRequest,@Param('courseId') courseId:string,@Param('aulaId') aulaId:string){
     return this.coursesService.deletaAula(req.user.uid,req.user.role,courseId,aulaId);
  }

  @Patch(':courseId/aulas/:aulaId')
  async updateAula(@Req() req: AuthRequest, @Param('courseId') courseId: string, @Param('aulaId') aulaId: string, @Body() body: updateAulaDto) {
    return this.coursesService.updateAula(courseId,aulaId,body,req.user.uid,req.user.role);
  }

  @Post(':courseId/aulas/:aulaId/atividades')
  async createAtividade(@Req() req:AuthRequest,@Param('courseId') courseId:string,@Param('aulaId') aulaId:string,@Body() body:CreateAtividadeDto){
    return this.coursesService.createAtividade(req.user.uid,courseId,aulaId,body)
  }

  @Patch(':courseId/aulas/:aulaId/atividade/:atividadeId')
  async UpdateAtividade(@Req() req:AuthRequest,@Param('courseId') courseId:string,@Param('aulaId') aulaId:string,@Param('atividadeId') atividadeId:string,@Body()
body:UpdateAtividadeDto){
  return this.coursesService.updateAtividade(req.user.uid,courseId,aulaId,atividadeId,body);
}

@Delete(':courseId/aulas/:aulaId/atividade/:atividadeId')
async deletaAtividade(@Req() req:AuthRequest,@Param('courseId') courseId:string,@Param('aulaId') aulaId:string,@Param('atividadeId') atividadeId:string){
  return this.coursesService.deleteAtividade(req.user.uid,courseId,aulaId,atividadeId);
}

  // --- GESTÃO DE PROVAS ---
  @Post(':courseId/provas')
  async createProva(@Req() req: AuthRequest, @Param('courseId') courseId: string, @Body() body: CreateProvaDto) {
    return this.coursesService.createProva(req.user.uid, courseId, body);
  }

  @Post(':courseId/provas/:provaId/questoes')
  async createQuestaoProva(@Req() req: AuthRequest, @Param('courseId') courseId: string, @Param('provaId') provaId: string, @Body() body: CreateQuestaoProvaDto) {
    return this.coursesService.CreateQuestaoProva(req.user.uid, courseId, provaId, body);
  }

  @Get(':courseId/provas/:provaId/gabarito')
  async getProvaComGabarito(@Req() req: AuthRequest, @Param('courseId') courseId: string, @Param('provaId') provaId: string) {
    return this.coursesService.getProvaComGabarito(req.user.uid, courseId, provaId);
  }

  // --- RELATÓRIOS ---
  @Get(':courseId/alunos')
  async getAlunos(@Req() req: AuthRequest, @Param('courseId') courseId: string) {
    return this.coursesService.getAlunosDoCurso(req.user.uid, courseId);
  }

  @Get('Meus-cursos')
  @roles('Instrutor','ADMIN')
  async getMeusCursos(@Req() req:AuthRequest){
    return this.coursesService.cursosDoInstrutor(req.user.uid);
  }
}


