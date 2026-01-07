import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Req,
  Patch,
  Param,
  Delete,
  Logger,
  NotAcceptableException,
  Query,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { FirebaseAuthGuard } from '../auth/firestore-auth.guard';
import { roles } from '../auth/roles.decorator'; 
import { Request } from 'express';
import { createCoursesDto } from './dto/create-courses.dto';
import { UpdateCoursesDto } from './dto/update-courses.dto';
import { RolesGuard } from '../auth/roles.guard';
import { createAulasDto } from './dto/createaulas';
import { updateAulaDto } from './dto/update-aulas.dto';
import { CreateAtividadeDto ,UpdateAtividadeDto } from './dto/create-atividade.dto';
import { ResponderAtividadeDto } from './dto/responde-atvidade.dto';
import { CreateProvaDto,CreateQuestaoProvaDto, UpdateProvaDto } from './dto/prova.dto';
import { ResponderProvaDto } from './dto/responder-prova.dto';
import { AulasCompletasGuard } from './gurards/Aulas-completas.guard';
import { ProvaLiberadaGuard } from './gurards/prova-liberada.guard';
import { StorageController } from './../storage/storage.controller';
import { ApiBearerAuth,ApiTags } from '@nestjs/swagger';
import{AuthGuard} from '@nestjs/passport';
import { Public } from '../auth/public.decorator';
import { CreateComentarioDto, UpdateComentarioDto } from './dto/comentarios.dto';
import { ServerResponse } from 'http';

interface AuthRequest extends Request {
  user: { uid: string; [key: string]: any };
}
@ApiBearerAuth()
@UseGuards(FirebaseAuthGuard,RolesGuard) // vai protege as rotas de cursos
@Controller('cursos')
export class CoursesController {
  Logger: any;
  constructor(private readonly coursesService: CoursesService) { this.Logger = new Logger
    (CoursesController.name);
  }

@Get('Disponiveis')  // ou @Get('disponiveis')
@Public()  // se for público
async getCursosDisponiveis() {
  return await this.coursesService.getAllPublished();  // ← Usa o NOVO método
}

  // cursos em que o usuário está matriculado
  @Get('Meus')
  @roles('Estudante','Instrutor','ADMIN')
  async getMyCourses(@Req() req: AuthRequest) {
    const user = req.user; // Função vem do FirabaseAuthGuard
    return this.coursesService.getCoursesByuser(user.uid);
  }

   // Quem pode cria cursos: instrutor/Admin
  @Post()
  @roles('Instrutor','ADMIN')
  async create(@Req() req: AuthRequest, @Body() body: createCoursesDto) {
    const user = req.user;

    return this.coursesService.createCourses(user.uid, body);
  }

    // Quem pode atulizar os cursos: instrutor/Admin
  @Patch(':id')
  @roles('Instrutor', 'ADMIN')
  async update(
    @Req() req: AuthRequest,
    @Param('id') id: string,
    @Body() body: UpdateCoursesDto,
  ) {
    const user = req.user;
    return this.coursesService.updateCourses(id, user.uid, body,user.role);
  }

  // Para deleta um curso: instrutor/Admin
  @Delete(':id')
  @roles('Instrutor','ADMIN')
  async remove(@Req() req: AuthRequest, @Param('id') id: string){
    const user = req.user;
    return this.coursesService.deletaCourses(id ,user.uid,user.role)
  }
 // Para arquiva um curso:instrutor/Admin
  @Patch(':id/arquiva')
  @roles('Instrutor','ADMIN')
  async arquivaCourse(@Req() req:AuthRequest,@Param('id') id:string){
    const user = req.user;
    return this.coursesService.arquivaCourses(user.uid,id,user.role);
  }
  //Para reativar um curso:instrutor/Admin
  @Patch(':id/reativar')
  @roles('Instrutor','ADMIN')
  async reativaCourse(@Req() req:AuthRequest,@Param('id') id:string,){
    const user = req.user;
    return this.coursesService.reativaCourse(id,user.uid,user.role);
  }

  // Para o estudante conseguir se matricular em um curso
@Post(':id/matricular')
@roles('Estudante','Instrutor','ADMIN')
async matricular(@Req() req: AuthRequest, @Param('id') courseId: string) {
  const user = req.user;
  return this.coursesService.matriculasUserCourse(user.uid, courseId);
}

 
 @Get(':id/aulas')
 @roles('Estudante','Instrutor','ADMIN')
  async getAulas(@Req() req: AuthRequest , @Param('id') courseId: string){
    const user = req.user;
    return this.coursesService.getCourseAulasForUser(user.uid , courseId);
  }


 @Get(':id/alunos')
 @roles('Instrutor','ADMIN')
 async getAlunos(@Req() req:AuthRequest , @Param('id') courseId: string){
  const user =  req.user;
  return this.coursesService.getAlunosDoCurso(user.uid, courseId);

 }


 // Para arquiva um aluno do curso(Opicinal para o instrutor)
 @Delete(':id/alunos/:userId')
 @roles('Instrutor','ADMIN')
   async arquivaAluno(@Req() req: AuthRequest, @Param('id') courseId:string,
   @Param('userId') alunoUidParam: string,@Body('uid') alunoUidBody?:string){
    const user = req.user;
    const alunoUid = alunoUidBody || alunoUidParam
    return this.coursesService.arquivaAlunoDoCurso(user.uid, courseId, alunoUid)
   }


   // Para reativa um aluno do curso

   @Patch(':id/alunos/:userId/reativar')
   @roles('Instrutor','ADMIN')
   async reativaAluno(@Req() req:AuthRequest,@Param('id') courseId,@Param('userId') alunoUid:string){
    
    const user = req.user;
    return this.coursesService.reativaAlunoDoCurso(user.uid,courseId,alunoUid);

   }
   // Para deleta um aluno do curso 
   @Delete(':id/alunos/:userId/definitivo')
   @roles( 'Instrutor','ADMIN')
   async romoverAluno(@Req() req:AuthRequest,@Param('id') courseId:string,@Param('userId') alunoUid:string){
    const user = req.user;
    return this.coursesService.deletaAlunoDoCurso(user.uid,courseId,alunoUid)
   }


@Post(':id/aulas')
@roles('Instrutor','ADMIN')
async createAula(@Req() req:AuthRequest,
@Param('id') courseId : string,@Body() body:createAulasDto,){
  const user = req.user;
   return this.coursesService.createAulas(user.uid,courseId,body);
}

  @Post(':courseId/aulas/:aulaId/concluir')
  @roles('Estudante')
  async concluirAula(
    @Req() req,
    @Param('courseId') courseId: string,
    @Param('aulaId') aulaId: string,
  ) {
    const userUid = req.user.uid;
    return this.coursesService.concluirAula(userUid, courseId, aulaId);
  }


  @Patch(':courseId/aulas/:aulaId')
  @roles('Instrutor',"ADMIN")
  async updateAula(@Req() req:AuthRequest ,@Param('courseId')courseId:string,
  @Param('aulaId') aulaId:string,@Body()body:updateAulaDto,){
    const user = req.user;
    return this.coursesService.updateAula(user.uid,courseId,aulaId,body);
  }
@Delete(':courseId/aulas/:aulaId')
 @roles('Instrutor',"ADMIN")
  async deleteAula(@Req() req:AuthRequest ,@Param('courseId')courseId:string,
  @Param('aulaId') aulaId:string,@Body()body:updateAulaDto,){
    const user = req.user;
    return this.coursesService.deletaAula(user.uid,courseId,aulaId,body);
  }


// criar uma atividade em uma aula 

@Post(':courseId/aulas/:aulaId/atividades')
@roles('Instrutor',"ADMIN")
async createAtividade(@Req() req:AuthRequest,@Param('courseId') courseId:string,
@Param('aulaId') aulaId:string,@Body() body:CreateAtividadeDto){
  const user = req.user;
  return this.coursesService.createAtividade(user.uid,courseId,aulaId,body)
}
//atulizar atividade
@Patch(':courseId/aulas/:aulaId/atividades/:atividadeId')
@roles('Instrutor','ADMIN')
async updateAtividade(@Req() req:AuthRequest,@Param('courseId') courseId:string,@Param('aulaId') aulaId:string,
@Param('atividadeId') atividadeId:string,@Body() body:UpdateAtividadeDto){
  const user = req.user;
  return this.coursesService.updateAtividade(
    user.uid,
    courseId,
    aulaId,
    atividadeId,
    body,);
}


  //Deleta atividade
@Delete(':courseId/aulas/:aulaId/atividades/:atividadeId')
@roles('Instrutor','ADMIN')
async deleleAtividade(@Req() req:AuthRequest,@Param('courseId') courseId:string,@Param('aulaId') aulaId:string,@Param('atividadeId') atividadeId:string){
  const user = req.user;
  return this.coursesService.deleteAtividade(user.uid,courseId,aulaId,atividadeId);
}
//lista as atividades da aula (aluno/instrutor)

@Get(':courseId/aulas/:aulaId/atividades')
@roles('Estudante','Instrutor','ADMIN')
async getAtividade(
  @Req() req: AuthRequest,
  @Param('courseId') courseId: string,
  @Param('aulaId') aulaId: string,
) {
  const user = req.user;
  return this.coursesService.getAtividadesDaAula(user.uid, courseId, aulaId);
}


@Post(':courseId/aulas/:aulaId/atividades/:atividadeId/responder')
@roles('Estudante')
async responderAtividade(@Req() req:AuthRequest,@Param('courseId') courseId:string, 
@Param('aulaId') aulaId:string,@Param('atividadeId') atividadeId:string,@Body() body: ResponderAtividadeDto){
  const user = req.user;
  return this.coursesService.responderAtividade(
    user.uid,
    courseId,
    aulaId,
    atividadeId,
    body
  );
}

// cria uma prova 
@Post(':courseId/provas')
@roles('Instrutor','ADMIN')
async createProva(
  @Req() req: AuthRequest,
  @Param('courseId') courseId: string,
  @Body() body: CreateProvaDto,
) {
  const user = req.user;
  return this.coursesService.createProva(user.uid, courseId, body);
}

// cria questão da prova
@Post(':courseId/provas/:provaId/questoes')
@roles('Instrutor','ADMIN')
async createQuestaoProva(
  @Req() req: AuthRequest,
  @Param('courseId') courseId: string,
  @Param('provaId') provaId: string,
  @Body() body: CreateQuestaoProvaDto,
) {
  const user = req.user;
  return this.coursesService.CreateQuestaoProva(
    user.uid,
    courseId,
    provaId,
    body,
  );
}

// instrutor ver as ativas 
@Get(':courseId/provas')
@roles('Instrutor','ADMIN')
async getProvasdoCursos(
  @Req() req:AuthRequest,@Param('courseId') courseId :string,
){
  const user = req.user;
  return this.coursesService.getProvasDoCurso(user.uid,courseId);
}
// instrutor ver as arquivadas
@Get(':courseId/provas/arquivadas')
@roles('Instrutor','ADMIN')
async getProvasArquivadasDoCurso(@Req() req:AuthRequest,@Param('courseId') courseId:string,){
  const user = req.user;
  return this.coursesService.getProvasArquivadasDoCurso(user.uid,courseId);

}

//instrutor ver todas 
@Get(':courseId/provas/todas')
@roles('Instrutor','ADMIN')
async getTodasProvasDoCurso(@Req() req:AuthRequest,@Param('courseId') courseId:string,){
  const user = req.user;
  return this.coursesService.getTodasProvasDoCurso(user.uid,courseId);
}

// Aluno busca a prova para responder
@Get(':courseId/provas/:provaId')
@roles('Estudante', 'Instrutor','ADMIN')
async getProvaParaAluno(
  @Req() req: AuthRequest,
  @Param('courseId') courseId: string,
  @Param('provaId') provaId: string,
) {
  const user = req.user;
  return this.coursesService.getProvaParaAluno(user.uid, courseId, provaId);
}

// Aluno responde prova
@UseGuards(AulasCompletasGuard,ProvaLiberadaGuard)
@Post(':courseId/provas/:provaId/responder')
@roles('Estudante')
async responderProva(
  @Req() req: AuthRequest,
  @Param('courseId') courseId: string,
  @Param('provaId') provaId: string,
  @Body() body: ResponderProvaDto,
) {

   console.log('Controller responderProva =>', { courseId, provaId, body });
  const user = req.user;
  return this.coursesService.responderProva(
    user.uid,
    courseId,
    provaId,
    body,
  );
}

// Instrutor vê prova com gabarito
@Get(':courseId/provas/:provaId/gabarito')
@roles('Instrutor','ADMIN')
async getProvaComGabarito(
  @Req() req: AuthRequest,
  @Param('courseId') courseId: string,
  @Param('provaId') provaId: string,
) {
  const user = req.user;
  return this.coursesService.getProvaComGabarito(user.uid, courseId, provaId);
}

// Atualizar prova
@Patch(':courseId/provas/:provaId')
@roles('Instrutor','ADMIN')
async updateProva(
  @Req() req: AuthRequest,
  @Param('courseId') courseId: string,
  @Param('provaId') provaId: string,
  @Body() body: UpdateProvaDto,
) {
  const user = req.user;
  return this.coursesService.updateProva(user.uid, courseId, provaId, body);
}

// Deletar prova
@Delete(':courseId/provas/:provaId')
@roles('Instrutor','ADMIN')
async deletaProva(
  @Req() req: AuthRequest,
  @Param('courseId') courseId: string,
  @Param('provaId') provaId: string,
) {
  const user = req.user;
  return this.coursesService.deleteProva(user.uid, courseId, provaId);
}

@Get('Meus/boletim')
@roles('Estudante','Instrutor','ADMIN')
async getMeuBoletim(@Req() req: AuthRequest){
  const user = req.user;
  return this.coursesService.getBoletimDoAluno(user.uid)
}

// Ranking do curso (instrutor/admin)
@Get(':courseId/relatorios/ranking')
@roles('Instrutor','ADMIN')
async getRankingCurso(@Req() req: AuthRequest,@Param('courseId') courseId:string,){
  const user = req.user;
  return this.coursesService.getRankingDoCurso(user.uid,courseId);
}

// Boletim detalhado de um aluno em um curso
// - Estudante vê o próprio
// - Instrutor/Admin pode ver de qualquer aluno (userId em param)
@Get(':courseId/alunos/:userId/boletim')
@roles('Estudante', 'Instrutor', 'ADMIN')
async getBoletimDetalhadoAlunoCurso(
  @Req() req: AuthRequest,
  @Param('courseId') courseId: string,
  @Param('userId') userId: string,
) {
  const user = req.user;

  // se for estudante, só pode ver o próprio boletim
  if (user.role === 'Estudante' && user.uid !== userId) {
    throw new NotAcceptableException('Você só pode ver o seu próprio boletim');
  }

  return this.coursesService.getBoletimDetalhadoAlunoCurso(userId, courseId);
}

@Get('materias/todas')
@roles('Estudante','Instrutor','ADMIN')
async getmaterias(){
  return this.coursesService.getAllMaterias();

}

@Get('materias/:materia')
@roles('Estudante','Instrutor','ADMIN')
async getCursosPorMateria(@Param('materia') materia:string){
  return this.coursesService.getCoursesByMateria(materia);
}

@Post('comentarios')
@roles('Estudante','Instrutor','ADMIN')
async criaComentario(@Req() req:AuthRequest,@Body() body:CreateComentarioDto){
  const user = req.user;
  return this.coursesService.criaComentario(user.uid,body)
}

@Get(':courseId/comentarios')
@roles('Estudante','Instrutor','ADMIN')
async getComentariosCurso(@Param('courseId') courseId:string,@Query('limit') limit?: number){
  return this.coursesService.getComentarios(courseId,undefined,limit);
}

@Get(':courseId/aulas/:aulaId/comentatrios')
@roles('Estudante','Instrutor','ADMIN')
async getComentariosAula(@Param('courseId') courseId:string,@Param('aulaId') aulaId:string,@Query('limit') limit?:number){
  return this.coursesService.getComentarios(courseId,aulaId,limit);
}

@Patch(':courseId/comentarios/:id')
@roles('Estudante')
async editarComentarioCurso(@Req()req:AuthRequest,@Param('courseId') courseId:string,@Param('id') 
comentarioId:string,@Body() body:UpdateComentarioDto)
{ return this.coursesService.editarComentario(courseId,null,comentarioId,req.user.uid,body);

}

@Patch(':courseId/aulas/:aulasId/comentarios/:id')
@roles('Estudante')
async editarComentarioAula(@Req() req:AuthRequest,@Param('courseId') courseId:string,@Param('aulaId') aulaId:string,@Param('id') comentarioId:string,
@Body() body:UpdateComentarioDto){
  return this.coursesService.editarComentario(courseId,aulaId,comentarioId,req.user.uid,body);
}
@Delete(':courseId/comentarios/id')
@roles('Estudante','Instrutor','ADMIN')
async deltaComentarioCurso(@Req() req:AuthRequest,@Param('courseId') courseId:string,@Param('id') comentarioId:string){
  return this.coursesService.deletaComentario(courseId,null,comentarioId,req.user.uid,req.user.role);
}

@Delete(':courseId/aulas/:aulasId/comentarios/:id')
@roles('Estudante','Instrutor','ADMIN')
async deletaComentarioAula(@Req() req:AuthRequest,@Param('courseId') courseId:string,@Param('aulaId') aulaId:string,@Param('id') comentarioId:string){
  return this.coursesService.deletaComentario(courseId,aulaId,comentarioId,req.user.uid,req.user.role);
}

}