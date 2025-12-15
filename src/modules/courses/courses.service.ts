import { Injectable, Logger, NotAcceptableException } from '@nestjs/common';
import { FirebaseAdminService } from 'src/modules/firebase-admin/firebase-admin.service';
import { createCoursesDto } from './dto/create-courses.dto';
import { UpdateCoursesDto } from './dto/update-courses.dto';
import { Role } from './../auth/roles.decorator';
import { createAulasDto } from './dto/createaulas';
import { updateAulaDto } from './dto/update-aulas.dto';
import { CreateAtividadeDto, UpdateAtividadeDto,} from './dto/create-atividade.dto';
import { ResponderAtividadeDto } from './dto/responde-atvidade.dto';

@Injectable()
export class CoursesService {
  private readonly logger = new Logger(CoursesService.name);
  private readonly cursosCollection = 'Cursos';
  private readonly matriculasCollection = 'Matriculas';
  private readonly aulasSubCollection = 'Aulas'
  private readonly atividadeSubCollection = 'Atividade'
  private readonly respostasAtividadesCollection = "respontasAtividade";

  constructor(private readonly firebaseAdminService: FirebaseAdminService) {}

  private get firestore() {
    return this.firebaseAdminService.getFirebase(); // Metodo que expoe admin.Firestore()
  }
  
  // Cria curso
  async createCourses(ownerUid: string, data: createCoursesDto) {
    const payload: any = {
      ...data,
      ownerUid: ownerUid,
      published: data.published ?? true,
      totalAulas: data.totalAulas ?? 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
      // Remove campos undefined (ex.: published quando não enviado)
      Object.keys(payload).forEach((key) => {
       if (payload[key] === undefined) {
        delete payload[key];
      }
     });
    const docRef = await this.firestore
      .collection(this.cursosCollection)
      .add(payload);
    this.logger.log(`Curso Criado: ${docRef.id} por ${ownerUid}`);
    const snap = await docRef.get();
    return { id: docRef.id, ...snap.data() };
  }
     
  //
  async getCoursesByuser(userUid: string){
    const matriculasSnap = await this.firestore.collection(this.matriculasCollection).where('userUid','==', userUid).get();

    if (matriculasSnap.empty){
      return[];
    }
   
    const courseIds = matriculasSnap.docs.map((doc) => (doc.data() as any).courseId,);
    
    const cursosRef = this.firestore.collection(this.cursosCollection);

    const cursosSnap = await cursosRef.where('__name__','in', courseIds).get();

    return cursosSnap.docs.map((doc)=>({
      id:doc.id,
      ...doc.data(),
    }));
  }
   
  async updateCourses(id: string, ownerUid: string, data: UpdateCoursesDto, role:Role) {
    const docRef = this.firestore.collection(this.cursosCollection).doc(id);
    const snap = await docRef.get();

    if(!snap.exists){
      throw new NotAcceptableException('Curso não encontrado');
    }

        // Se não for Adm, precisa ser dono do curso 
    if (role !== 'ADMIN' && snap.data()?.ownerUid !== ownerUid) {
      throw new NotAcceptableException(
        'Curso não pertece a você',
      );
    }
    const payload = {
      ...data,
      updatedAt: new Date(),
    };

    await docRef.update(payload);
    return { id, ...snap.data(), ...payload };
  }

   // Deleta o curso
  async deleteCourses(id: string, ownerUid: string, role:Role) {
    const docRef = this.firestore.collection(this.cursosCollection).doc(id);
    const snap = await docRef.get();

    if (!snap.exists){
      throw new NotAcceptableException('Curso não encontrado');
    }

    if (role!=='ADMIN' && snap.data()?.ownerUid !== ownerUid) {
      throw new NotAcceptableException(
        'Curso não pertece a você',
      );
    }
    await docRef.delete();
    return { success: true };
  }

async getAllPublished(){
  const snapshot = await this.firestore
  .collection(this.cursosCollection)
  .where('published', '==',true)
  .get();

 return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  }
   
  // lista alunos no curso

async getAlunosDoCurso(instrutorUId:string, courseId: string){
  const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get();
  if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUId){
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

    //Busca matriculas deste curso 
  const snap = await this.firestore.collection(this.matriculasCollection).where('courseId', '==',courseId).get();
   const alunos = await Promise.all(snap.docs.map(async(doc)=>{
    const data = doc.data() as any;
    const userUid = data.userUid

   const user = await this.firebaseAdminService.getUserByUid(userUid);
    return {
      id:doc.id,
      userUid,
      courseId: data.courseId,
      nome: user.displayName,
      email: user.email
     }  
   }),
  );
     return alunos;
}

   // remove  aluno do curso
async removerAlunoDoCurso( instrutorUId: string, courseId:string, alunoId: string){
  const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get();
 
  if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUId){
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
}

const ref = this.firestore.collection(this.matriculasCollection);

const snap =  await ref.where('courseId', '==', courseId).where('userUid','==',alunoId).get();

let docs =  snap .docs;

if (docs.length === 0) {
  throw new NotAcceptableException('Aluno não encontrado neste curso');
}
  const batch = this.firestore.batch();
  docs.forEach((doc)=> batch.delete(doc.ref));
  await batch.commit();

  return{Sucesso: true};


}

//Metodo para mudar Instrutor de curso

async forceChangeOwner(courseId:string, novoInstrutorUid: string){
  const docRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const snap = await docRef.get();

  if (!snap.exists) {
    throw new NotAcceptableException('Curso não encontrado');
  }

  const  payload = {
    ownerUid: novoInstrutorUid,
    updatedAt: new Date(),
  };

  await docRef.update(payload);
  return { id: snap.id , ...snap.data(),...payload};
 }



async matriculasUserCourse(userUid: string, courseId: string) {
  // 1) evita matrícula duplicada
  const snap = await this.firestore
    .collection(this.matriculasCollection)
    .where('userUid', '==', userUid)
    .where('courseId', '==', courseId)
    .get();

  if (!snap.empty) {
    return {
      sucesso: false,
      message: 'Usuário já está matriculado neste curso',
    };
  }

  // 2) carrega curso para pegar título e dono
  const courseDoc = await this.firestore
    .collection(this.cursosCollection)
    .doc(courseId)
    .get();

  if (!courseDoc.exists) {
    throw new NotAcceptableException('Curso não encontrado');
  }

  const courseData = courseDoc.data() as any;
  const courseTitle = courseData.titulo ?? courseData.nome ?? courseData.titulo;
  const instrutorUid = courseData.ownerUid;

  // 3) carrega dados do aluno e do instrutor via Admin SDK
  const aluno = await this.firebaseAdminService.getUserByUid(userUid);
  const instrutor = await this.firebaseAdminService.getUserByUid(instrutorUid);

  // 4) conta quantas aulas existem no curso
  const aulasSnap = await this.firestore
    .collection(this.cursosCollection)
    .doc(courseId)
    .collection(this.aulasSubCollection)
    .get();

  const totalAulas = aulasSnap.size;

  // 5) monta matrícula já com progresso zerado
 const payload: any = {
  userUid,
  userName: aluno.displayName ?? aluno.email,
  instrutorUid,
  instrutorName: instrutor.displayName ?? instrutor.email,
  courseId,
  courseTitle,
  totalAulas,
  aulasConcluidas: 0,
  aulasConcluidasIds: [],
  progressoCurso: 0,
  notaFinalCurso: null,
  createdAt: new Date(),
};

Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

  const docRef = await this.firestore
    .collection(this.matriculasCollection)
    .add(payload);

  return { sucesso: true, id: docRef.id, ...payload };
}


async getCourseAulasForUser(userUid: string, courseId: string) {
  const matriculaSnap = await this.firestore
    .collection(this.matriculasCollection)
    .where('userUid', '==', userUid)
    .where('courseId', '==', courseId).limit(1)
    .get();

  if (matriculaSnap.empty) {
    throw new NotAcceptableException('Você não está matriculado neste curso');
  }
    const matriculaData = matriculaSnap.docs[0].data() as any; 

  // busca dados do curso
  const courseDoc = await this.firestore
    .collection(this.cursosCollection)
    .doc(courseId)
    .get();

  if (!courseDoc.exists) {
    throw new NotAcceptableException('Curso não encontrado');
  }

  const courseData = courseDoc.data() as any;

  // busca aulas
  const aulasSnap = await this.firestore
    .collection(this.cursosCollection)
    .doc(courseId)
    .collection(this.aulasSubCollection)
    .orderBy('ordem')
    .get();

  const aulas = aulasSnap.docs.map((doc) => {
    const data = doc.data() as any;
    const createdAt =
      data.createAt && typeof data.createAt.toDate === 'function'
        ? data.createAt.toDate().toISOString()
        : null;

    return {
      id: doc.id,
      titulo: data.titulo,
      descricao: data.descrição,
      ordem: data.ordem,
      tipo: data.tipo, // 'PDF' | 'Video_Gravado' | 'LIVE'
      linkConteudo: data.pdfUrl || data.videoUrl || data.liveUrl || null,
      criadaEm: createdAt,
    };
  });

  return {
    curso: {
      id: courseId,
     titulo : courseData.title,
     progresso : matriculaData.progressoCurso ?? 0,
     totalAulas : matriculaData.totalAulas ?? aulas.length,
     aulasConcluidas : matriculaData.aulasConcluidas ?? 0,
     notaFinalCurso: matriculaData.notaFinalCurso ?? null,
    },
    aulas,
  };
}


async createAulas(instrutorUid: string, courseId: string, data: createAulasDto) {
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();

  if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  const courseData = courseDoc.data() as any;
  const totalAulas = courseData.totalLessons ?? 0;

  // conta aulas já criadas
  const aulasSnap = await courseRef.collection(this.aulasSubCollection).get();
  const aulasCriadas = aulasSnap.size;

  if (totalAulas > 0 && aulasCriadas >= totalAulas) {
    throw new NotAcceptableException('Número máximo de aulas para este curso já foi atingido');
  }

  const aulasRef = courseRef.collection(this.aulasSubCollection);
  const payload: any = { ...data, createAt: new Date() };
  Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

  const docRef = await aulasRef.add(payload);
  const snap = await docRef.get();
  return { id: docRef.id, ...snap.data() };
}

async updateAula(instrutorUId:string,courseId:string,aulaId:string,data:updateAulaDto){
  const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get()

  if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUId){
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }
  const docRef =  this.firestore.collection(this.cursosCollection).doc(courseId).collection(this.aulasSubCollection).doc(aulaId);
  const snap = await docRef.get();
     if(!snap.exists){
      throw new NotAcceptableException('Aula não encontrada');
     }

     const payload: any = {
      ...data,
      updateAt: new Date(),
     };
     Object.keys(payload).forEach((key) => {
    if (payload[key] === undefined) delete payload[key];
  });
    await docRef.update(payload);
    const updated =  await docRef.get();
    return {id : updated.id,...updated.data()};

}


// Marca uma aula como concluída e atualiza automaticamente o progressoCurso
async concluirAula(userUid: string, courseId: string, aulaId: string) {
  if (!aulaId || typeof aulaId !== 'string') {
    throw new NotAcceptableException('Aula inválida');
  }

  return await this.firestore.runTransaction(async (transaction) => {
    const matriculasRef = this.firestore.collection(this.matriculasCollection);
    const snap = await transaction.get(
      matriculasRef.where('userUid', '==', userUid).where('courseId', '==', courseId).limit(1)
    );

    if (snap.empty) {
      throw new NotAcceptableException('Você não está matriculado neste curso');
    }

    const docRef = snap.docs[0].ref;
    const data = snap.docs[0].data() as any;

    const aulasConcluidasIds = (data.aulasConcluidasIds ?? []).filter(Boolean) as string[];
    if (aulasConcluidasIds.includes(aulaId)) {
      // Aula já concluída
      return {
        sucesso: true,
        progressoCurso: data.progressoCurso ?? 0,
        aulasConcluidas: aulasConcluidasIds.length,
        totalAulas: data.totalAulas ?? 0,
        mensagem: 'Aula já estava concluída'
      };
    }

    // Adiciona aula e recalcula tudo
    const totalAulas = data.totalAulas ?? 0;
    const novasConcluidasIds = [...aulasConcluidasIds, aulaId];
    const aulasConcluidas = novasConcluidasIds.length;
    const progressoCurso = totalAulas > 0 ? Math.round((aulasConcluidas / totalAulas) * 100) : 0;

    transaction.update(docRef, {
      aulasConcluidasIds: novasConcluidasIds,
      aulasConcluidas,
      progressoCurso
    });

    return {
      sucesso: true,
      progressoCurso,
      aulasConcluidas,
      totalAulas
    };
  });
}

async deleteAula(instrutorUId: string, courseId: string, aulaId: string, body: updateAulaDto){
  if(!aulaId || typeof aulaId !=="string"){
    throw new NotAcceptableException('Aula inválida');
  }
  //garante que o curso existe e pertence ao instrutor
  const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get();
  
    if(!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUId){
        throw new NotAcceptableException('Curso não encontrado para este instrutor');
    }
    const docRef = this.firestore.collection(this.cursosCollection).doc(courseId).collection(this.aulasSubCollection).doc(aulaId);

    const snap = await docRef.get();
    if ( !snap.exists){
      throw new NotAcceptableException('Aula não encontrada');
    }
    await docRef.delete(); // apagar a aula dentro do curso

    return {sucesso: 'Aula deletada' }
}

//criar uma atividade dentro de uma aula 
async createAtividade(instrutorUId:string,courseId:string,aulaId:string,data:CreateAtividadeDto,){
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();

  if (!courseDoc.exists || courseDoc.data()?.ownerUid !==instrutorUId){
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }
  const aulaRef = courseRef.collection(this.aulasSubCollection).doc(aulaId);
  const aulaDoc = await aulaRef.get();
  if(!aulaDoc.exists){
    throw new NotAcceptableException('Aula não encontrada');
  }
   
  const atividadesRef = aulaRef.collection(this.atividadeSubCollection);
  const payload : any = {...data,createAt: new Date()};
    Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

    const docRef = await atividadesRef.add(payload);
    const snap = await docRef.get();
    return { id:docRef.id,...snap.data()};
}


//atualizar atividade 

async updateAtividade(instrutorUId:string,courseId:string,aulaId:string,atividadeId:string,data:UpdateAtividadeDto){
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();
  
  if(!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUId){
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  const aulaRef =  courseRef.collection(this.aulasSubCollection).doc(aulaId);
  const aulaDoc = await aulaRef.get();
  if(!aulaDoc.exists){
    throw new NotAcceptableException('Aula não encontrado');
  }
  const docRef = aulaRef.collection(this.atividadeSubCollection).doc(atividadeId);
  const snap = await docRef.get();
  if(!snap.exists){
    throw new NotAcceptableException('Atividade não encontrada');
  }

  const payload: any = {...data,updateAt:new Date()};
   Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

   await docRef .update(payload);
   const updated = await docRef.get();
   return {id:updated.id,...updated.data()};
}

// deleta uma atividade 
async deleteAtividade(instrutorUId:string,courseId:string,aulaId:string,atividadeId:string,){
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();
  if (!courseDoc.exists || courseDoc.data()?.ownerUid ! ==instrutorUId){
     throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }
  const aulasRef = courseRef.collection(this.aulasSubCollection).doc(aulaId);
  const aulaDoc = await aulasRef.get();
  if(!aulaDoc.exists){
    throw new NotAcceptableException('Aula não encontrada');
  }
  const docRef = courseRef.collection(this.aulasSubCollection).doc(aulaId);
  const snap = await docRef.get();
 if(!snap.exists){
  throw new NotAcceptableException('Atividade não encotrada');
 }
await docRef.delete() // deleta a atividade dentro da aula
 return { sucesso: 'Atividade deletada'};
}
  // lista as atividade de uma aula 

 async getAtividadesDaAula(userUid: string, courseId: string, aulaId: string) {
  this.logger.debug(
    `getAtividadesDaAula userUid=${userUid} courseId=${courseId} aulaId=${aulaId}`,
  );

  if (!userUid || !courseId) {
    throw new NotAcceptableException('Parâmetros inválidos para listar atividades');
  }

  const matriculaSnap = await this.firestore
    .collection(this.matriculasCollection)
    .where('userUid', '==', userUid)
    .where('courseId', '==', courseId)
    .limit(1)
    .get();

  if (matriculaSnap.empty) {
    throw new NotAcceptableException('Você não está matriculado neste curso');
  }

  const aulaRef = this.firestore
    .collection(this.cursosCollection)
    .doc(courseId)
    .collection(this.aulasSubCollection)
    .doc(aulaId);

  const aulaDoc = await aulaRef.get();
  if (!aulaDoc.exists) {
    throw new NotAcceptableException('Aula não encontrada');
  }

  const atividadesSnap = await aulaRef
    .collection(this.atividadeSubCollection)
    .orderBy('ordem')
    .get();

  const atividades = atividadesSnap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as any),
  }));

  return {
    aula: {
      id: aulaId,
      ...(aulaDoc.data() as any),
    },
    atividades,
  };
}

async responderAtividade(userUid:string,courseId:string,aulaId:string,atividadeId:string,data:ResponderAtividadeDto){
// Vai garante que o estudante vai ta matriculado no curso
 const matriculaSnap = await this.firestore.collection(this.matriculasCollection)
 .where('userUid','==',userUid).where('courseId','==',courseId).limit(1).get();

 if(matriculaSnap.empty){
  throw new NotAcceptableException('Você não está matriculado neste curso');
 }

 const matriculaId = matriculaSnap.docs[0].id;


 // Vai carregar a atividade para saber  tipo e responda correta

 const atividadeRef = this.firestore.collection(this.cursosCollection)
 .doc(courseId).collection(this.aulasSubCollection).doc(aulaId).collection(this.atividadeSubCollection).doc(atividadeId);

 const atividadeDoc = await atividadeRef.get();
  if(!atividadeDoc.exists){
    throw new NotAcceptableException('Atividade não encontrado');
  }

  const atvidade = atividadeDoc.data() as any;

  let correta = null;
  let notaObtida = 0;


  const payload : any = {
    userUid,
    matriculaId,
    courseId,
    aulaId,
    atividadeId,
    respondaAluno: data.respostaAluno,
    correta,
    notaObtida,
    tempoGastoSegundos:data.tempoGastoSegundos ?? null,
    respondidaEm : new Date(),

  };
  Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

   const docRef = await this.firestore.collection(this.respostasAtividadesCollection).add(payload);
   return { id: docRef.id,...payload};
   }

}
