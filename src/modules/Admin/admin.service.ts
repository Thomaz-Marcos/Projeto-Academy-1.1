import { Injectable } from "@nestjs/common";
import { FirebaseAdminService } from "../firebase-admin/firebase-admin.service";
import { CoursesService } from "../courses/courses.service";



@Injectable()
export class AdminService{
    constructor(
        private readonly firebaseAdmin : FirebaseAdminService,
        private readonly coursesService: CoursesService,
    ){}

  async getDashboard(){
    const firestore = this.firebaseAdmin.getFirebase();

    const totalMatriculasSnap = await firestore.collection('Matriculas').count().get();

    const totalMatriculas  = totalMatriculasSnap.data().count ?? 0;


    const cursosPopularesSnap = await firestore.collection('Cursos').where('published','==',true).orderBy('matriculasCount','desc').
    limit(5).get();

    const cursosPopulares = cursosPopularesSnap.docs.map((doc)=>({
        id:doc.id,
        title:  doc.data().title,
        matriculasCount : doc.data().matriculasCount ?? 0,
        totalAulas : doc.data().totalAulas ?? 0,

    }));

    const retencaoSnap = await firestore.collection('Matriculas').where('progressoCurso','>=',50).count().get();

    const retidos = retencaoSnap.data().count ?? 0;
    const retencaoMedia = totalMatriculas > 0 ? Math.round((retidos / totalMatriculas) * 100):0;

    const matriculasRef = firestore.collection('Matriculas');
    
    const [faixa0a25Snap,faixa26a50Snap,faixa51a75Snap,faixa76a99Snap,faixa100Snap] = 
    await Promise.all([
      matriculasRef.where('progressoCurso','>=',0).
      where('progressoCurso','<=',25).count().get(),
      matriculasRef.where('progressoCurso','>=',26).
      where('progresso','<=',50).count().get(),
      matriculasRef.where('progresso','>=',51).
      where('progresso','<=',75).count().get(),
      matriculasRef.where('progresso','>=',76).
      where('progresso','<=',99).count().get(),
      matriculasRef.where('progresso','==',100).count().get(),
      
    ]);
      
    const distribuicaoProgresso = {
      faixa0a25Snap: faixa0a25Snap.data().count ?? 0,
      faixa26a50Snap:faixa26a50Snap.data().count ?? 0,
      faixa51a75Snap:faixa51a75Snap.data().count ?? 0,
      faixa76a99Snap:faixa76a99Snap.data().count ?? 0,
      faixa100Snap:faixa100Snap.data().count ?? 0,
    };
    return {
        totalMatriculas,
        cursosPopulares,
        retencaoMedia,
        distribuicaoProgresso,
        timestamp : new Date().toISOString(),
    };


  }


}