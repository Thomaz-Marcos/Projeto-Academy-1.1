import { Injectable, Logger } from "@nestjs/common";
import { FirebaseAdminService } from "../firebase-admin/firebase-admin.service";
import { CoursesService } from "../courses/courses.service";
import { Role } from "../auth/roles.decorator";

@Injectable()
export class AdminService {
    private readonly logger = new Logger(AdminService.name);

    constructor(
        private readonly firebaseAdmin: FirebaseAdminService,
        private readonly coursesService: CoursesService, // Injeção do CoursesService
    ) { }

    // O AdminService atua como uma "fachada" (Facade), delegando para quem sabe mexer nos dados
    async renomearMateria(nomeAtual: string, novoNome: string) {
        this.logger.log(`Admin solicitou renomeação: ${nomeAtual} -> ${novoNome}`);
        return this.coursesService.renomearMateria(nomeAtual, novoNome);
    }

    async deletaCursoArquivado(courseId: string, ownerUid: string, role: Role){
      this.logger.log(`Admin Solicitou exclusão definitiva do curso: ${courseId} -> ${ownerUid}`)
      return this.coursesService.adminForceDeleteArquivado(courseId,ownerUid,role)
    }

    async getDashboard() {
        const firestore = this.firebaseAdmin.getFirebase();

        // 1. Total Matrículas
        const totalMatriculasSnap = await firestore.collection('Matriculas').count().get();
        const totalMatriculas = totalMatriculasSnap.data().count ?? 0;

        // 2. Cursos Populares 
        const cursosPopularesSnap = await firestore.collectionGroup('Cursos') // <--- Use collectionGroup para buscar em subcoleções
            .where('published', '==', true)
            .orderBy('matriculasCount', 'desc')
            .limit(5)
            .get();

        const cursosPopulares = cursosPopularesSnap.docs.map((doc) => ({
            id: doc.id,
            title: doc.data().title,
            matriculasCount: doc.data().matriculasCount ?? 0,
            totalAulas: doc.data().totalAulas ?? 0,
        }));

        // 3. Retenção
        const retencaoSnap = await firestore.collection('Matriculas')
            .where('progressoCurso', '>=', 50)
            .count().get();

        const retidos = retencaoSnap.data().count ?? 0;
        const retencaoMedia = totalMatriculas > 0 ? Math.round((retidos / totalMatriculas) * 100) : 0;

        // 4. Distribuição de Progresso (CORRIGIDO OS NOMES DOS CAMPOS)
        const matriculasRef = firestore.collection('Matriculas');

        // Você estava usando 'progresso' em vez de 'progressoCurso' nas linhas abaixo
        const [faixa0a25Snap, faixa26a50Snap, faixa51a75Snap, faixa76a99Snap, faixa100Snap] =
            await Promise.all([
                matriculasRef.where('progressoCurso', '>=', 0).where('progressoCurso', '<=', 25).count().get(),
                matriculasRef.where('progressoCurso', '>=', 26).where('progressoCurso', '<=', 50).count().get(),
                matriculasRef.where('progressoCurso', '>=', 51).where('progressoCurso', '<=', 75).count().get(),
                matriculasRef.where('progressoCurso', '>=', 76).where('progressoCurso', '<=', 99).count().get(),
                matriculasRef.where('progressoCurso', '==', 100).count().get(),
            ]);

        const distribuicaoProgresso = {
            faixa0a25Snap: faixa0a25Snap.data().count ?? 0,
            faixa26a50Snap: faixa26a50Snap.data().count ?? 0,
            faixa51a75Snap: faixa51a75Snap.data().count ?? 0,
            faixa76a99Snap: faixa76a99Snap.data().count ?? 0,
            faixa100Snap: faixa100Snap.data().count ?? 0,
        };

        return {
            totalMatriculas,
            cursosPopulares,
            retencaoMedia,
            distribuicaoProgresso,
            timestamp: new Date().toISOString(),
        };
    }


    async mudarCurso(courseId:string,){}
}
