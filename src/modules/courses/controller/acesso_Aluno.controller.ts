import { Controller, Get, Post, Body, UseGuards, Req, Patch, Param, Delete, Query, NotAcceptableException } from '@nestjs/common';
import { CoursesService } from '../courses.service';
import { FirebaseAuthGuard } from '../../auth/firestore-auth.guard';
import { RolesGuard } from '../../auth/roles.guard';
import { roles } from '../../auth/roles.decorator';
import { Request } from 'express';
import { ApiBearerAuth, ApiTags,ApiQuery } from '@nestjs/swagger';
import { CreateComentarioDto, UpdateComentarioDto } from '../dto/comentarios.dto';
import { ResponderAtividadeDto } from '../dto/responde-atvidade.dto';
import { ResponderProvaDto } from '../dto/responder-prova.dto';
import { AulasCompletasGuard } from '../gurards/Aulas-completas.guard';
import { ProvaLiberadaGuard } from '../gurards/prova-liberada.guard';

interface AuthRequest extends Request {
  user: { uid: string; role: string; [key: string]: any };
}
@ApiTags('Cursos - Área do Aluno')
@ApiBearerAuth()
@UseGuards(FirebaseAuthGuard, RolesGuard)
@Controller('cursos')
export class CoursesStudentController {
  constructor(private readonly coursesService: CoursesService) {}

  // Listar meus cursos
  @Get('Meus')
  @roles('Estudante', 'Instrutor', 'ADMIN')
  async getMyCourses(@Req() req: AuthRequest) {
    return this.coursesService.getCoursesByuser(req.user.uid);
  }

  // Matricular
  @Post(':courseId/matricular')
  @roles('Estudante', 'Instrutor', 'ADMIN')
  async matricular(@Req() req: AuthRequest, @Param('courseId') courseId: string) {
    return this.coursesService.matricularAluno(req.user.uid, courseId);
  }

  // Ver Aulas
  @Get(':courseId/aulas')
  @roles('Estudante', 'Instrutor', 'ADMIN')
  async getAulas(@Req() req: AuthRequest, @Param('courseId') courseId: string) {
    return this.coursesService.getCourseAulasForUser(req.user.uid, courseId);
  }

  // ver as atividades
  @Get(':courseId/aulas/:aulaId/atividades')
  @UseGuards(FirebaseAuthGuard)
  async getAtividades(@Req() req:AuthRequest,@Param('courseId') courseId:string,@Param('aulaId') aulaId:string){
    return this.coursesService.getAtividadesDaAula(req.user.uid,req.user.role,courseId,aulaId);
  }
  @Post(':courseId/aulas/:aulaId/atividade/:atividadeId/responder')
  async responderAtividade(@Req() req:AuthRequest,@Param('courseId') courseId:string,@Param('aulaId') aulaId:string,@Param('atividadeId') atividadeId:string,
@Body() body:ResponderAtividadeDto){
    return this.coursesService.responderAtividade(req.user.uid,courseId,aulaId,atividadeId,body)
  }

  // Concluir Aula
  @Post(':courseId/aulas/:aulaId/concluir')
  @roles('Estudante')
  async concluirAula(@Req() req: AuthRequest, @Param('courseId') courseId: string, @Param('aulaId') aulaId: string) {
    return this.coursesService.concluirAula(req.user.uid, courseId, aulaId);
  }

  // COMENTÁRIOS
  @Post('comentarios')
  @roles('Estudante', 'Instrutor', 'ADMIN')
  async criaComentario(@Req() req: AuthRequest, @Body() body: CreateComentarioDto) {
    return this.coursesService.criaComentario(req.user.uid, body);
  }

 @Get(':courseId/comentarios')
  @roles('Estudante', 'Instrutor', 'ADMIN')
  async getComentariosCurso(@Param('courseId') courseId: string, @Query('limit') limit?: number) {
    return this.coursesService.getComentarios(courseId, undefined, limit);
  }
  @Get(':courseId/aula/:aulaId/comentarios')
  @roles('Estudante','Instrutor','ADMIN')
  async getComentariosAula(@Param('courseId') courseId:string,@Param('aulaId') aulaId:string,@Query('limit') limit?:number){
    return this.coursesService.getComentarios(courseId,aulaId,limit);
  }

  @Patch(':courseId/comentarios/:comentariosId')
  @roles('Estudante','Instrutor','ADMIN')
  @ApiQuery({name:'aulaId',required:false,description:'ID da aula(opcional se for curso)'})
  async editarComentario(@Req() req:AuthRequest,@Param('courseId') courseId:string,@Param('comentariosId') comentariosId:string,
  @Body() body:UpdateComentarioDto,@Query('aulaId') aulaId?:string){
    return this.coursesService.editarComentario(courseId,aulaId ?? null,comentariosId,req.user.uid,body);
  }
  
  @Delete(':courseId/comentarios/:comentariosId')
  @roles('Estudante','Instrutor','ADMIN')
   @ApiQuery({name:'aulaId',required:false,description:'ID da aula(opcional se for curso'})
  async deletaComentario(@Req() req:AuthRequest,@Param('courseId') courseId:string,@Param('comentariosId') comentariosId:string,
  @Query('aulaId') aulaId?:string){
    return this.coursesService.deletaComentario(courseId,aulaId ?? null,comentariosId,req.user.uid,req.user.role);
  }
  // PROVAS E ATIVIDADES (Aluno)
  @Get(':courseId/provas/:provaId')
  @roles('Estudante', 'Instrutor', 'ADMIN')
  async getProvaParaAluno(@Req() req: AuthRequest, @Param('courseId') courseId: string, @Param('provaId') provaId: string) {
    return this.coursesService.getProvaParaAluno(req.user.uid, courseId, provaId);
  }

  @UseGuards(AulasCompletasGuard, ProvaLiberadaGuard)
  @Post(':courseId/provas/:provaId/responder')
  @roles('Estudante')
  async responderProva(@Req() req: AuthRequest, @Param('courseId') courseId: string, @Param('provaId') provaId: string, @Body() body: ResponderProvaDto) {
    return this.coursesService.responderProva(req.user.uid, courseId, provaId, body);
  }

  // Boletins
  @Get('Meus/boletim')
  @roles('Estudante', 'Instrutor', 'ADMIN')
  async getMeuBoletim(@Req() req: AuthRequest) {
    return this.coursesService.getBoletimDoAluno(req.user.uid);
  }
}
