import {  CanActivate,ExecutionContext,ForbiddenException,Injectable, } from "@nestjs/common";
import { FirebaseAdminService } from "src/modules/firebase-admin/firebase-admin.service";
import { Request } from "express";

@Injectable()
export class AulasCompletasGuard implements CanActivate {
  constructor(private readonly firebaseAdminService: FirebaseAdminService) {}


  private get firestore(){
    return this.firebaseAdminService.getFirebase();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
      const req = context.switchToHttp().getRequest<Request>() as any;
      const user = req.user;
      const courseId = req.params.courseId as string;

      if (!user || !courseId){
        throw new ForbiddenException('Dados inválidos para verificar liberação de prova.',);
      }

      const matriculasSnap = await this.firestore.collection('Matriculas').where('userUid','==',user.uid).
      where('courseId','==',courseId).limit(1).get();

      if(matriculasSnap.empty){
        throw new ForbiddenException('Você não está matriculado neste curso.');
      }

      const mData = matriculasSnap.docs[0].data() as any;
      const totalAulas = mData.totalAulas ?? 0;
      const aulasConcluidas = mData.aulasConcluidas ?? 0;

      if (!totalAulas || totalAulas <= 0){
        throw new ForbiddenException('Curso sem aulas configuradas.Prova não pode ser liberada.');
      }
      if (aulasConcluidas < totalAulas) {
        throw new ForbiddenException('Você ainda não concluiu todas as aulas deste curso para fazer a prova.');
      }

      return true;

  }
}


