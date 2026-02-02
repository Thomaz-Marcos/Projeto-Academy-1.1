import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { FirebaseAdminService } from 'src/modules/firebase-admin/firebase-admin.service';
import { Request } from 'express';

@Injectable()
export class ProvaLiberadaGuard implements CanActivate {
  constructor(private readonly firebaseAdminService: FirebaseAdminService) {}

  private get firestore() {
    return this.firebaseAdminService.getFirebase();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>() as any;
    
    // 1. Tratamento de IDs (Mantendo a lógica inteligente que criamos)
    let rawCourseId = req.params.courseId as string;
    let cleanCourseId = rawCourseId;
    try { cleanCourseId = decodeURIComponent(rawCourseId).trim(); } catch (e) {}
    const provaId = (req.params.provaId as string)?.trim();

    if (!cleanCourseId || !provaId) throw new ForbiddenException('IDs inválidos.');

    // 2. Busca o Curso (Estratégia Dupla)
    let cursoDocRef: any = null;
    const directRef = this.firestore.collection('Cursos').doc(cleanCourseId);
    const directSnap = await directRef.get();

    if (directSnap.exists) {
        cursoDocRef = directRef;
    } else {
        const querySnap = await this.firestore.collectionGroup('Cursos')
            .where('id', '==', cleanCourseId).limit(1).get();
        if (!querySnap.empty) cursoDocRef = querySnap.docs[0].ref;
    }

    if (!cursoDocRef) throw new ForbiddenException(`Curso '${cleanCourseId}' não encontrado.`);

    // 3. Busca a Prova
    const provaRef = cursoDocRef.collection('Provas').doc(provaId);
    const provaDoc = await provaRef.get();

    if (!provaDoc.exists) throw new ForbiddenException('Prova não encontrada.');

    // 4. NOVA REGRA: Apenas checa flag manual 'liberada'
    // Removemos checagem de datas. Se o aluno completou as aulas (Guard anterior), ele entra.
    const data = provaDoc.data() as any;
    const liberada = data.liberada ?? true; // Default true se não tiver o campo

    if (!liberada) {
        throw new ForbiddenException('Esta prova foi bloqueada pelo instrutor.');
    }

    // Passa o ID correto do curso para o Controller
    req.params.courseId = cursoDocRef.id; 

    return true;
  }
}
