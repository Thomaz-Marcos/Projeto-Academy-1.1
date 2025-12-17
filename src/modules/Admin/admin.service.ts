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
    const firestore = this.firebaseAdmin.firestore;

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

    return {
        totalMatriculas,
        cursosPopulares,
        retencaoMedia,
        timestamp : new Date().toISOString(),
    };


  }


}