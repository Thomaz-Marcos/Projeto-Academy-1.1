import { CanActivate,ExecutionContext,ForbiddenException,Injectable } from '@nestjs/common';
import { FirebaseAdminService } from 'src/modules/firebase-admin/firebase-admin.service';
import { Request } from 'express';

@Injectable()
export class ProvaLiberadaGuard implements CanActivate{
    constructor(private readonly FirebaseAdminService:FirebaseAdminService){}

    private get firestore(){
        return this.FirebaseAdminService.getFirebase()
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const req = context.switchToHttp().getRequest<Request>() as any;
        const courseId = req.params.courseId as string;
        const provaId = req.params.provaId as string;

        if (!courseId || !provaId ){
            throw new ForbiddenException('Dados inválidos para verificar prova');
        }

        const provaRef = this.firestore.collection('Cursos').doc(courseId).collection('Provas').doc(provaId);
        const provaDoc = await provaRef.get();

        if(!provaDoc.exists){
            throw new ForbiddenException('Prova não encontrada.');
        }
        const data = provaDoc.data() as any;

        const liberada = data.liberada ?? true;

        const agora = new Date();

       const inicio = data.dataInicio && typeof data.dataInicio.toDate === 'function' ?
       data.dataInicio.toDate():
       data.dataInicio ?
       new Date(data.dataInicio) : null;

       const fim = data.dataFim && typeof data.dataFim.toDate === 'function' ?
       data.dataFim.toDate():
       data.dataFim ?
       new Date(data.dataFim):
       null;

       if (!liberada){
        throw new ForbiddenException('Esta prova ainda não foi liberada pelo instrutor.');
       }
       if (inicio && agora < inicio){
        throw new ForbiddenException('Prova ainda não está disponível');
       }
       if(fim && agora > fim){
        throw new ForbiddenException('O periodo desta prova já terminou');
       }

       return true;
        
    }
}
