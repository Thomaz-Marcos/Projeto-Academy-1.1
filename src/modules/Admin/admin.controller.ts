import {
  Controller,
  Post,
  Body,
  Delete,
  Param,
  UseGuards,
  Get,
  Patch,
  Req,
  Inject,
  Query
} from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firestore-auth.guard';
import { roles } from '../auth/roles.decorator';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { RolesGuard } from '../auth/roles.guard';
import { CoursesService } from './../courses/courses.service';
import { AdminService } from './admin.service';
import type { AuthRequest } from '../auth/auth-request.interface';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiResponse, ApiTags,ApiQuery } from '@nestjs/swagger';
import { SetRoleDto, ChangeInstructorDto, RenameMateriaDto } from './admin.dto';
import { ListaUsuarioDto } from './lista-usu.dto';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(FirebaseAuthGuard, RolesGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly firebaseAdmin: FirebaseAdminService , private readonly coursesService : CoursesService,
    private readonly adminService : AdminService,
  ) {}

  // 1) BOOTSTRAP: cria o primeiro ADMIN (sem @roles) Deixa isso aqui ate terminar o desenvolmento e colocar o ADM Do academia Everst
  @Post('bootstrap-admin')
  async bootstrapAdmin(@Body('uid') uid: string) {
    await this.firebaseAdmin.setUserRole(uid, 'ADMIN');
    return { success: true, uid, role: 'ADMIN' };
  }

 @Post('set-instrutor')
@roles('ADMIN')
@ApiOperation({ summary: 'Promover usuário a Instrutor' })
async setInstrutor(@Body() body: SetRoleDto) {
  return this.adminService.promoverUsuario(body.uid, 'Instrutor');
}


  @Delete('users/:uid')
  @roles('ADMIN')
  async deleteUser(@Param('uid') uid: string) {
    await this.firebaseAdmin.deleteUser(uid);
    return { success: true, uid };
  }

 @Post('set-admin')
@roles('ADMIN')
@ApiOperation({ summary: 'Promover usuário a Admin' })
async setAdmin(@Body() body: SetRoleDto) {
  return this.adminService.promoverUsuario(body.uid, 'ADMIN');
}

@Post('set-estudante')
@roles('ADMIN')
@ApiOperation({ summary: 'Rebaixar usuário para Estudante' })
async setEstudante(@Body() body: SetRoleDto) {
  return this.adminService.promoverUsuario(body.uid, 'Estudante');
}

  @Post('cursos/:courseId/mudar-instrutor')
  @roles('ADMIN')
  async mudarInstrutor(@Param('courseId') courseId:string,@Body() body:ChangeInstructorDto){
    const curso = await this.coursesService.forceChangeOwner(courseId,body.novoInstrutorUid);
    return {success: true,curso}
  }

  @Get('dashboard')
  @roles('ADMIN')
  async getDashboard(){
    return this.adminService.getDashboard();
  }
  
  @Delete(':courseId/arquivados/definitivo')
  @roles('ADMIN')
  async deleteArquivadosDefinitivos(@Req() req:AuthRequest,@Param('courseId') id:string){
    return this.adminService.deletaCursoArquivado(id,req.user.uid,req.user.role)
  }
  
  @Patch('materias/admin/:nomeAtual/renomear')
  @roles('ADMIN')
  async renomearmateria(@Param('nomeAtual')nomeAual:string,@Body()body:RenameMateriaDto)
  {
    return this.adminService.moveMateria(nomeAual,body.novoNome)
  }
    @Delete('materias/:id')
    @roles('ADMIN')
  async deleteMateria(@Req() req: AuthRequest, @Param('id') id: string) {
    return this.adminService.deleteMateriaCompleta(id, req.user.role);
  }


@Get('Usuarios')
@roles('ADMIN')
@ApiOperation({ summary: 'Listar usuários com paginação' })
 @ApiQuery({ name: 'paginaToken', required: false, description: 'Token para a próxima página (deixe vazio na 1ª vez)' })
async listaUsuarios(
  @Query('limit') limit: number = 20,
  @Query('paginaToken') paginaToken?: string
) {
  console.log('Params recebidos:', { limit, paginaToken }); 
  return this.adminService.listaUsuario(limit, paginaToken);
}

@Patch('users/:uid/banir')
@roles('ADMIN')
@ApiOperation({ summary: 'Banir (true) ou desbanir (false) usuário' })
async banirUsuario(@Param('uid') uid: string, @Body('banir') banir: boolean) {
  return this.adminService.banirUsuario(uid, banir);
}

}
