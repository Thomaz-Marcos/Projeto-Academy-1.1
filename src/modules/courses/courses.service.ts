import { Injectable, Logger, NotAcceptableException, Controller } from '@nestjs/common';
import { FirebaseAdminService } from 'src/modules/firebase-admin/firebase-admin.service';
import { createCoursesDto } from './dto/create-courses.dto';
import { UpdateCoursesDto } from './dto/update-courses.dto';
import { Role, roles } from './../auth/roles.decorator';
import { createAulasDto } from './dto/createaulas';
import { updateAulaDto } from './dto/update-aulas.dto';
import { AtividadeTipo, CreateAtividadeDto, UpdateAtividadeDto,} from './dto/create-atividade.dto';
import { ResponderAtividadeDto } from './dto/responde-atvidade.dto';
import { CreateProvaDto, CreateQuestaoProvaDto, UpdateProvaDto } from './dto/prova.dto';
import { ResponderProvaDto } from './dto/responder-prova.dto';
import { NotificaçãoService } from '../notificação/notificaçao.service';

@Injectable()
export class CoursesService {
  private readonly logger = new Logger(CoursesService.name);
  private readonly cursosCollection = 'Cursos';
  private readonly matriculasCollection = 'Matriculas';
  private readonly aulasSubCollection = 'Aulas';
  private readonly atividadeSubCollection = 'Atividade';
  private readonly respostasAtividadesCollection = "respontas de Atividade";
  private readonly provasSubCollection = 'Provas';
  private readonly questaoProvasSubCollection = 'Questoes';
  private readonly respostasProvasCollection = 'Respontas de provas';
  private readonly arquivadosCollection = 'Arquivados';

  constructor(private readonly firebaseAdminService: FirebaseAdminService,
    private readonly notificaçãoService : NotificaçãoService,
  ) {}

  private get firestore() {
    return this.firebaseAdminService.getFirebase(); // Metodo que expoe admin.Firestore()
  }
  
  // Criar o curso(Precisa ser instrutor ou admin)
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
     
  // exibir quais curso o estudante está matriculado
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

   // Forma de altera o curso (Mas precisar ser dono do curso,com a excessão do Admin )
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

   // Arquiva um curso 
  async arquivaCourses(instrutorUid:string,courseId:string,role:Role) {

    const cursoRef = this.firestore.collection(this.cursosCollection).doc(courseId);
    const cursoSnap = await cursoRef.get();

    if (!cursoSnap.exists){
      throw new NotAcceptableException('Curso não encontrado');
    }
    if (role !=='ADMIN' && cursoSnap.data()?.ownerUid !== instrutorUid){
      throw new NotAcceptableException(
        'Curso não pertece a você',
      );
    }

    const rootArquivado = this.firestore.collection(this.arquivadosCollection).doc(courseId);
    const batch = this.firestore.batch();

    //Move o curso 
    batch.set(rootArquivado.collection('Curso').doc(courseId), cursoSnap.data()!,{
      merge:true
    });
    // Move Aulas e Atividades
    const aulasSnap = await cursoRef.collection(this.aulasSubCollection).get();
    aulasSnap.docs.forEach(async(aulaDoc) =>{
      //aula
      batch.set(rootArquivado.collection('Aulas').doc(aulaDoc),aulaDoc.data()!,{
        merge:true
      });

      //atividade
      const atividadesRef = aulaDoc.ref.collection(this.atividadeSubCollection);
      const atividadesSnap = await atividadesRef.get();
      atividadesSnap.docs.forEach(atividadeDoc =>
        batch.set(rootArquivado.collection('Aulas').doc(aulaDoc.id).collection(this.atividadeSubCollection)
      .doc(atividadeDoc.id),atividadeDoc.data()!,{merge:true})
      );
    });

    //Provas e questoes
    const provasSnap = await cursoRef.collection(this.provasSubCollection).get();
    //Prova
    provasSnap.docs.forEach(async (provaDoc)=>{
      batch.set(rootArquivado.collection('Provas').doc(provaDoc.id),provaDoc.data()!,
    {merge:true});
    //questao
    const questoesRef = provaDoc.ref.collection(this.questaoProvasSubCollection);
    const questoesSnap = await questoesRef.get();
    questoesSnap.docs.forEach (questaoDoc =>
      batch.set(rootArquivado.collection('Provas').doc(provaDoc.id).collection(this.questaoProvasSubCollection).doc(questaoDoc.id),questaoDoc.data()!,
      {merge:true})
    );
    });
    await batch.commit();
    
    // apagar a origem dela
    await this.deletaCourses(courseId,instrutorUid,role);

    return { sucesso : 'Curso arquivado'}
    
  }
  //Deleta um curso
   async deletaCourses(id: string, ownerUid: string,role:Role) {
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
    const data = snap.data() as any;
    if(!data.deleted){
      throw new NotAcceptableException('Curso precisa estar aquivada antes de ser deletada')
    }
    await docRef.delete();
    return {sucesso: 'curso deleta' }
    
  }

// Reativa um curso 
  async  reativaCourse(courseId:string,ownerUid:string,role:Role){
    const rootArquivado = this.firestore.collection(this.arquivadosCollection).doc(courseId);
    const cursoArquivadosRef = rootArquivado.collection('Cursos').doc(courseId);
    const cursoArquivadossnap = await cursoArquivadosRef.get();

    if(!cursoArquivadossnap.exists){
      throw new NotAcceptableException('Curso não encontrado');
    }
    if(role !== "ADMIN" && cursoArquivadossnap.data()?.ownerUid !== ownerUid){
      throw new NotAcceptableException('Curso não pertece a você');
    }

    const data = cursoArquivadossnap.data() as any;
    if(!data.deleted){
      throw new NotAcceptableException('Curso não está aquivado');
    }
   
    const novoCursoRef = this.firestore.collection(this.cursosCollection).doc(courseId);
    await novoCursoRef.set({
      ...data,
      deleted:false,
      deletedAt:null,
      reactivatedAt:new Date(),
    },{merge:true});

    return{sucesso:'Curso reativado'}
  }


  private async moverSubDosArquivados(rootArquivado: any,cursoRef: any){
    const tipos = ['Aulas','Provas'];
    for (const tipo of tipos){
      const subArquivada = await rootArquivado.collection(tipo).get();
      const batch = this.firestore.batch();

      subArquivada.docs.forEach(doc => {
        const origemRef = cursoRef.collection(tipo).doc(doc.id);
        batch.set(origemRef,doc.data()!,{merge:true});

        doc.ref.collection('Atividade').get().then(sub =>{
          sub.docs.forEach (ss => batch.set(origemRef.collection('Atividade').doc(ss.id),ss.data()!));
        });

        doc.ref.collection('Questoes').get().then(sub => {
          sub.docs.forEach(ss=> batch.set(origemRef.collection('Questoes').doc(ss.id),ss.id()!));
        });
      });

      await batch.commit();
    }
  }

      // lista os cursos publicados 
async getAllPublished(){
  const snapshot = await this.firestore
  .collection(this.cursosCollection)
  .where('published', '==',true)
  .where('deleted','==',false)
  .get();

 return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  }
   
  // lista os alunos de um curso

async getAlunosDoCurso(instrutorUId: string, courseId: string) {
  let courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get();
 if(!courseDoc.exists){
  courseDoc = await this.firestore.collection(this.arquivadosCollection).doc(courseId).collection('Cursos').doc(courseId).get();
 }
  if (
    !courseDoc.exists ||
    courseDoc.data()?.ownerUid !== instrutorUId
  ) {
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  const snap = await this.firestore
    .collection(this.matriculasCollection)
    .where('courseId', '==', courseId)
    .where('deleted', '!=', true)
    .get();

  const alunos = await Promise.all(
    snap.docs.map(async (doc) => {
      const data = doc.data() as any;
      const userUid = data.userUid;
      const user = await this.firebaseAdminService.getUserByUid(userUid);

      return {
        id: doc.id,
        userUid,
        courseId: data.courseId,
        nome: user.displayName,
        email: user.email,
      };
    }),
  );

  return alunos;
}

   // remove  aluno do curso
async arquivaAlunoDoCurso( instrutorUId: string, courseId:string, alunoId: string){
  const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get();
 
  if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUId){
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
}

const ref = this.firestore.collection(this.matriculasCollection);

const snap =  await ref.where('courseId', '==', courseId).where('userUid','==',alunoId).where('deleted','!=',true)
.get();

let docs =  snap .docs;

if (docs.length === 0) {
  throw new NotAcceptableException('Aluno não encontrado neste curso');
}
 const batch = this.firestore.batch();
 docs.forEach((doc)=>
batch.update(doc.ref,{
  deleted : true,
  deletedAt : new Date(),
}),
);
await batch.commit()
return { sucesso: true};


}

// Deleta o aluno
async deletaAlunoDoCurso(instrutorUid:string,courseId:string,alunoId:string){
  const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get()
  
  if(!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid){
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  const ref = this.firestore.collection(this.matriculasCollection);

  const snap = await ref.where('courseId','==',courseId).where('userUid','==',alunoId).get();

  const docs = snap.docs;


  if(docs.length === 0 ){
    throw new NotAcceptableException('Aluno não encontrado para neste curso');
  }

  const batch = this.firestore.batch();
  docs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();

  return { sucesso:true};
}

//Reativa um aluno

async reativaAlunoDoCurso(instrutorUid:string,courseId:string,alunoId:string){
  const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get()
  
  if(!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid){
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  const ref = this.firestore.collection(this.matriculasCollection);

  const snap = await ref.where('courseId','==',courseId).where('userUid','==',alunoId).where('deleted','==',true).get();

  const docs = snap.docs;

  if(docs.length === 0 ){
    throw new NotAcceptableException('Nenhuma matricula arquivada para este aluno neste curso')
  };

  const batch = this.firestore.batch();
  docs.forEach((doc) => batch.update(doc.ref,{
    deleted:false,
    deletedAt: null,
    reactivatedAt: new Date(),
  }),
);

   await batch.commit();

   return { sucesso: true};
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


  // Faz a matricula em um curso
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
  const courseTitle = courseData.titulo ?? courseData.nome ?? courseData.title;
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
  notaAtividades:0,
  notaProvas:0,
  createdAt: new Date(),
};

Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

  const docRef = await this.firestore
    .collection(this.matriculasCollection)
    .add(payload);

    // Notificação de matricula confirmada

    try{
      const tokenSnap = await this.firestore.collection('UserNotificationTokens').doc(userUid).get();
      const token = (tokenSnap.data() as any)?.token;

      if (token){
        await this.notificaçãoService.sendToToken(token,{
          title: 'matricula confirmada',
          body:`Você foi matriculado no curso ${courseId}`,
          data:{courseId},
        });
      }
    } catch (e) {
      this.logger.warn('Falha ao enviar notificação de matricula', e as any)
    }

  return { sucesso: true, id: docRef.id, ...payload };
}

// lista  as aulas dentro que tem no curso para o aluno
async getCourseAulasForUser(userUid: string, courseId: string) {
  const matriculaSnap = await this.firestore
    .collection(this.matriculasCollection)
    .where('userUid', '==', userUid)
    .where('courseId', '==', courseId).where('deleted','!=',true)
    .limit(1)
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

// Metodo para criar aula no curso 
async createAulas(instrutorUid: string, courseId: string, data: createAulasDto) {
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();

  if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  const courseData = courseDoc.data() as any;
  const totalAulas = courseData.totalAulas ?? 0;

  // conta aulas já criadas
  const aulasSnap = await courseRef.collection(this.aulasSubCollection).get();
  const aulasCriadas = aulasSnap.size;

  if (totalAulas > 0 && aulasCriadas >= totalAulas) {
    throw new NotAcceptableException('Número máximo de aulas para este curso já foi atingido');
  }

  const aulasRef = courseRef.collection(this.aulasSubCollection);
  const payload: any = { ...data, createdAt: new Date() };
  Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

  const docRef = await aulasRef.add(payload);
  const snap = await docRef.get();
  return { id: docRef.id, ...snap.data() };
}

// Metodo para altera aula no curso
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

  // 1) roda a transaction e guarda o resultado
  const result = await this.firestore.runTransaction(async (transaction) => {
    const matriculasRef = this.firestore.collection(this.matriculasCollection);
    const snap = await transaction.get(
      matriculasRef
        .where('userUid', '==', userUid)
        .where('courseId', '==', courseId)
        .limit(1),
    );

    if (snap.empty) {
      throw new NotAcceptableException(
        'Você não está matriculado neste curso',
      );
    }

    const docRef = snap.docs[0].ref;
    const data = snap.docs[0].data() as any;

    const aulasConcluidasIds = (data.aulasConcluidasIds ?? []).filter(
      Boolean,
    ) as string[];

    if (aulasConcluidasIds.includes(aulaId)) {
      return {
        sucesso: true,
        progressoCurso: data.progressoCurso ?? 0,
        aulasConcluidas: aulasConcluidasIds.length,
        totalAulas: data.totalAulas ?? 0,
        mensagem: 'Aula já estava concluída',
      };
    }

    const totalAulas = data.totalAulas ?? 0;
    const novasConcluidasIds = [...aulasConcluidasIds, aulaId];
    const aulasConcluidas = novasConcluidasIds.length;
    const progressoCurso =
      totalAulas > 0 ? Math.round((aulasConcluidas / totalAulas) * 100) : 0;

    transaction.update(docRef, {
      aulasConcluidasIds: novasConcluidasIds,
      aulasConcluidas,
      progressoCurso,
    });

    return {
      sucesso: true,
      progressoCurso,
      aulasConcluidas,
      totalAulas,
    };
  });
// enviar notificação  de que o aluno concluir uma aula 
  try {
    const tokenSnap = await this.firestore
      .collection('UserNotificationTokens')
      .doc(userUid)
      .get();
    const token = (tokenSnap.data() as any)?.token;

    if (token) {
      await this.notificaçãoService.sendToToken(token, {
        title: 'Aula concluída',
        body: 'Você concluiu uma aula do curso.',
        data: { courseId, aulaId },
      });
    }
  } catch (e) {
    this.logger.warn('Falha ao enviar notificação de aula concluída', e as any);
  }

  return result;
}


// Metodo para arquiva aula uma aula no curso(No caso usar a tecnica Soft delete)
async arquivaAula(instrutorUId: string, courseId: string, aulaId: string, body: updateAulaDto){
  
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
    await docRef.update({
      deleted: true,
      deletedAt: new Date(),
    });

    return {sucesso: 'Aula arquivada' }
}

// metodo para deleta aula no curso
async deletaAula(instrutorUId: string, courseId: string, aulaId: string, body: updateAulaDto){
  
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
    const data = snap.data() as any;
    if(!data.deleted){
      throw new NotAcceptableException('Aula precisa estar aquivada antes de ser deletada')
    }
    await docRef.delete();
    return {sucesso: 'Aula deleta' }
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

  //atualizar atividade dentro de uma aula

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

//Para arquiva uma ativade

async arquivaAtividade(instrutorUid:string,courseId:string,aulaId:string,atividadeId:string){
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();

  if(!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid){
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  const aulasRef =  courseRef.collection(this.aulasSubCollection).doc(aulaId);
  const  aulaDoc = await aulasRef.get();
   
   if(!aulaDoc.exists){
    throw new NotAcceptableException('Aula não encontrada');
   }

   const  atividadesRef = aulasRef.collection(this.atividadeSubCollection).doc(atividadeId);
   const snap = await atividadesRef.get();
   if(!snap.exists){
    throw new NotAcceptableException('Atividade não encontrada');
   }

   await atividadesRef.update({
    deleted:true,
    deletedAt: new Date(),
   });

   return { sucesso: 'Atividade arquivada'}
}

//Reativa uma atividade

async reativaAtividade(instrutorUid:string,courseId:string,aulaId:string,atividadeId:string){
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();

  if(!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid){
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  const aulasRef =  courseRef.collection(this.aulasSubCollection).doc(aulaId);
  const  aulaDoc = await aulasRef.get();
   
   if(!aulaDoc.exists){
    throw new NotAcceptableException('Aula não encontrada');
   }

   const  atividadesRef = aulasRef.collection(this.atividadeSubCollection).doc(atividadeId);
   const snap = await atividadesRef.get();
   if(!snap.exists){
    throw new NotAcceptableException('Atividade não encontrada');
   }

   const data = snap.data() as any;
   if(!data.deleted){
    throw new NotAcceptableException('Atividade não está arquivada');
   }

   await atividadesRef.update({
    deleted:false,
    deletedAt:null,
    reactivatedAt:new Date(),
   });
   return { sucesso: 'Atividade reativada'};
}

// deleta uma atividade dentro da aula 

async deleteAtividade(instrutorUId:string,courseId:string,aulaId:string,atividadeId:string,){
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();
  if (!courseDoc.exists || courseDoc.data()?.ownerUid !==instrutorUId){
     throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }
  const aulasRef = courseRef.collection(this.aulasSubCollection).doc(aulaId);
  const aulaDoc = await aulasRef.get();
  if(!aulaDoc.exists){
    throw new NotAcceptableException('Aula não encontrada');
  }
  const atividadeRef = aulasRef.collection(this.atividadeSubCollection).doc(atividadeId);
  const snap = await atividadeRef.get();
 if(!snap.exists){
  throw new NotAcceptableException('Atividade não encotrada');
 }

  const data = snap.data() as any;
  if(!data.deleted){
  throw new NotAcceptableException('Atividade precisar estar arquivada antes de ser deletada')
}

await atividadeRef.delete() // deleta a atividade dentro da aula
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
    .where('courseId', '==', courseId).where('deleted','!=',true)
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
    .collection(this.atividadeSubCollection).where('deleted','!=',true)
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

// Metodo para responder a atividade dentro da aula

async responderAtividade(
  userUid: string,
  courseId: string,
  aulaId: string,
  atividadeId: string,
  data: ResponderAtividadeDto,
) {
  // 1) garante matrícula
  const matriculaSnap = await this.firestore
    .collection(this.matriculasCollection)
    .where('userUid', '==', userUid)
    .where('courseId', '==', courseId).where('deleted','!=',true)
    .limit(1)
    .get();

  if (matriculaSnap.empty) {
    throw new NotAcceptableException('Você não está matriculado neste curso');
  }

  const matriculaRef = matriculaSnap.docs[0].ref;
  const matriculaId = matriculaSnap.docs[0].id;

  // 2) carrega atividade
  const atividadeRef = this.firestore
    .collection(this.cursosCollection)
    .doc(courseId)
    .collection(this.aulasSubCollection)
    .doc(aulaId)
    .collection(this.atividadeSubCollection)
    .doc(atividadeId);

  const atividadeDoc = await atividadeRef.get();
  if (!atividadeDoc.exists) {
    throw new NotAcceptableException('Atividade não encontrada');
  }

  const atividade = atividadeDoc.data() as any;

  const tipo: AtividadeTipo = atividade.tipo;
  const pontuacaoMaxima: number = atividade.pontuacaoMaxima ?? 0;
  const pesoNaNota: number = atividade.pesoNaNota ?? 1;

  let correta: boolean | null = null;
  let notaObtida = 0;

  if (tipo === 'Quiz') {
    if (atividade.respostaCorreta !== undefined) {
      correta = data.respostaAluno === atividade.respostaCorreta;
      notaObtida = correta ? pontuacaoMaxima : 0;
    }
  } else {
    // ExercicioTexto / Upload: por padrão 0, para correção manual futura
    correta = null;
    notaObtida = 0;
  }

  const payload: any = {
    userUid,
    matriculaId,
    courseId,
    aulaId,
    atividadeId,
    respostaAluno: data.respostaAluno,
    correta,
    notaObtida,
    pesoNaNota,
    tempoGastoSegundos: data.tempoGastoSegundos ?? null,
    respondidaEm: new Date(),
  };
  Object.keys(payload).forEach(
    (k) => payload[k] === undefined && delete payload[k],
  );

  const respRef = await this.firestore
    .collection(this.respostasAtividadesCollection)
    .add(payload);

  // 3) atualiza notaAtividades e notaFinalCurso na matrícula
  const matriculaAtualSnap = await matriculaRef.get();
  const mData = matriculaAtualSnap.data() as any;

  const notaAtividadesAtual = mData.notaAtividades ?? 0;
  const novaNotaAtividades = notaAtividadesAtual + notaObtida * pesoNaNota;

  const notaProvas = mData.notaProvas ?? 0;

  const notaFinalCurso =
    Math.round((novaNotaAtividades * 0.4 + notaProvas * 0.6) * 100) / 100;

  await matriculaRef.set(
    {
      notaAtividades: novaNotaAtividades,
      notaFinalCurso,
    },
    { merge: true },
  );

  try{
    const tokenSnap = await this.firestore.collection('UserNotificationTokens').doc(userUid).get();
    const token = (tokenSnap.data() as any)?.token;

    if(token){
      await this.notificaçãoService.sendToToken(token,{
        title: 'Atividade respondida',
        body: `Sua atividade foi registrada e a nota foi atualizada`,
        data:{courseId,aulaId,atividadeId},
      });
    }

  }catch(e){
    this.logger.warn('Falha ao enviar notificação de atividade', e as any)
  }
  return { id: respRef.id, ...payload };
}


 // Cria a prova dentro do curso 
   async createProva(instrutorUid:string,courseId:string,data:CreateProvaDto){
    const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
    const courseDoc = await courseRef.get()

     if(!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid){
      throw new NotAcceptableException('Curos não encontrado para este isntrutor');
    }
    const provasRef = courseRef.collection(this.provasSubCollection);
    const payload: any  = {...data,deleted:false,deletedAt:null,createdAt:new Date(),};
     
    Object.keys(payload).forEach((k)=> payload[k] === undefined && delete payload[k]);

     const docRef = await provasRef.add(payload);
     const snap = await docRef.get();
     return {id: docRef.id,...snap.data()};
 
   }

   //Criar questoes dentro da prova para o curso

   async CreateQuestaoProva(
  instrutorUid: string,
  courseId: string,
  provaId: string,
  data: CreateQuestaoProvaDto,
) {
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();

  if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  const provaRef = courseRef.collection(this.provasSubCollection).doc(provaId);
  const provaDoc = await provaRef.get();
  if (!provaDoc.exists) {
    throw new NotAcceptableException('Prova não encontrada');
  }

  // Questão visível ao aluno
  const questoesRef = provaRef.collection(this.questaoProvasSubCollection);

  const questaoPayload: any = {
    enunciado: data.enunciado,
    tipo: data.tipo,
    opcoes: data.opcoes ?? [],
    createdAt: new Date(),
  };
  Object.keys(questaoPayload).forEach(
    (k) => questaoPayload[k] === undefined && delete questaoPayload[k],
  );

  const questaoDocRef = await questoesRef.add(questaoPayload);

  // Gabarito com pontuação/peso definidos pelo instrutor
  const gabaritosRef = provaRef.collection('Gabaritos');
  const gabaritoPayload: any = {
    questaoId: questaoDocRef.id,
    respostaCorreta: data.respostaCorreta,
    pontuaçãoMaxima: data.pontuaçãoMaxima,
    pesoNaNota: data.pesoNaNota ?? 1,
    createdAt: new Date(),
  };
  Object.keys(gabaritoPayload).forEach(
    (k) => gabaritoPayload[k] === undefined && delete gabaritoPayload[k],
  );

  await gabaritosRef.doc(questaoDocRef.id).set(gabaritoPayload);

  const snap = await questaoDocRef.get();
  return { id: questaoDocRef.id, ...snap.data() };
}

// Exibir a prova para o aluno 
async getProvaParaAluno(userUid: string, courseId: string, provaId: string) {
  const matriculasSnap = await this.firestore
    .collection(this.matriculasCollection)
    .where('userUid', '==', userUid)
    .where('courseId', '==', courseId).where('deleted','!=',true)
    .limit(1)
    .get();

  if (matriculasSnap.empty) {
    throw new NotAcceptableException('Você não está matriculado neste curso');
  }

  const provaRef = this.firestore
    .collection(this.cursosCollection)
    .doc(courseId)
    .collection(this.provasSubCollection)
    .doc(provaId);

  const provaDoc = await provaRef.get();
  if (!provaDoc.exists) {
    throw new NotAcceptableException('Prova não encontrado');
  }

  const provaData = provaDoc.data() as any;

  // Prova arquivada não pode ser acessada pelo aluno
  if (provaData.deleted) {
    throw new NotAcceptableException('Prova arquivada');
  }

  const questoesSnap = await provaRef
    .collection(this.questaoProvasSubCollection)
    .orderBy('enunciado')
    .get();

  const questoes = questoesSnap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as any),
  }));

  return {
    prova: { id: provaId, ...provaData },
    questoes,
  };
}

// Metodo para o aluno pode responder a prova

async responderProva(userUid:string,courseId:string,provaId:string,data:ResponderProvaDto){
   
  this.logger.debug(
    `responderProva userUid=${userUid} courseId=${courseId} provaId=${provaId}`,);

  const matriculasSnap = await this.firestore.collection(this.matriculasCollection).where('userUid','==',userUid)
  .where('courseId','==',courseId).where('deleted','!=',true)
  .limit(1).get();

  if(matriculasSnap.empty){
     this.logger.warn(
      `Nenhuma matrícula para userUid=${userUid} courseId=${courseId}`,
    );
    throw new NotAcceptableException('Você não está matriculado neste curso');
  }
  const matriculaRef = matriculasSnap.docs[0].ref;
  const matriculaId = matriculasSnap.docs[0].id;

  const provaRef = this.firestore
    .collection(this.cursosCollection)
    .doc(courseId)
    .collection(this.provasSubCollection)
    .doc(provaId);

  const provaDoc = await provaRef.get();
  if (!provaDoc.exists) {
    throw new NotAcceptableException('Prova não encontrada');
  }

  // questões visíveis (sem gabarito)
  const questoesSnap = await provaRef
    .collection(this.questaoProvasSubCollection)
    .orderBy('enunciado')
    .get();

  const questoes = questoesSnap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as any),
  }));

  if (questoes.length !== data.respostas.length) {
    throw new NotAcceptableException('Número de respostas inválido');
  }

  // gabaritos (respostaCorreta + pontuacao)
  const gabaritosSnap = await provaRef.collection('Gabaritos').get();
  const gabaritosMap = new Map<string, any>();
  gabaritosSnap.docs.forEach((doc) => gabaritosMap.set(doc.id, doc.data()));

  let notaObtida = 0;
  const detalhes: any[] = [];

  questoes.forEach((q, index) => {
    const respostaAluno = data.respostas[index];
    const gabarito = gabaritosMap.get(q.id);
     const tipo = q.tipo;
     const pontuaçãoMaxima =gabarito?.pontuaçãoMaxima ?? 0;
     const pesoNaNota = gabarito?.pesoNaNota ?? 1 ;

     let correta: boolean | null = null;
     let notaQuestao = 0;
    

    if (gabarito && (tipo === 'multipla_escolha' || tipo === 'verdadeiro_falso')) {
      if (gabarito.respostaCorreta !== undefined){
        correta = respostaAluno === gabarito.respostaCorreta;
        notaQuestao = correta ? pontuaçãoMaxima  * pesoNaNota:0;
      }
    } else{
      correta = null;
      notaQuestao = 0;
    }

    notaObtida += notaQuestao;
    detalhes.push({
      questaoId: q.id,
      respostaAluno,
      respostaCorreta: gabarito?.respostaCorreta ?? null, // só se quiser devolver
      correta,
      pontuaçãoMaxima,
      pesoNaNota,
      notaQuestao,
    });
  });

  const provaData = provaDoc.data() as any;
  const pontuaçãoMaxima = provaData.pontuaçãoMaxima ?? notaObtida;

  const payload: any = {
    userUid,
    matriculaId,
    courseId,
    provaId,
    respostas: data.respostas,
    detalhes,
    notaObtida,
    pontuaçãoMaxima,
    respondidaEm: new Date(),
  };

 const docRef = await this.firestore
  .collection(this.respostasProvasCollection)
  .add(payload);

// Atualiza notaProvas e notaFinalCurso na matrícula
const matriculaSnapAtual = await matriculaRef.get();
const mData = matriculaSnapAtual.data() as any;

const notaProvasAtual = mData.notaProvas ?? 0;
// se quiser somar todas as provas:
const novaNotaProvas = notaProvasAtual + notaObtida;
// se quiser só a última prova, use: const novaNotaProvas = notaObtida;

const notaAtividades = mData.notaAtividades ?? 0;

const notaFinalCurso =
  Math.round((notaAtividades * 0.4 + novaNotaProvas * 0.6) * 100) / 100;

await matriculaRef.set(
  {
    notaProvas: novaNotaProvas,
    notaFinalCurso,
  },
  { merge: true },
);

try{
  const tokenSnap = await this.firestore.collection('UserNotificationTokens').doc(userUid).get();
  const token = (tokenSnap.data() as any)?.token;

  if(token){
    await this.notificaçãoService.sendToToken(token,{
       title: 'Prova respondida',
       body: `Sua nota da prova foi resgitrada: ${notaObtida}/${pontuaçãoMaxima}`,
       data:{courseId,provaId},
    });
  }

}catch(e) {
  this.logger.warn('Falha ao enviar notificação de prova',e as any);
}

return { id: docRef.id, ...payload };
}



// lista as provas ativas para o instrutor 

async getProvasDoCurso(instrutorUid:string,courseId:string){
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();
  
  if(!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid){
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  if(courseDoc.data()?.deleted){
    throw new NotAcceptableException('Curso arquivado')
  }

  const provasSnap = await courseRef.collection(this.provasSubCollection).where('deleted','!=',true).
  orderBy('createdAt','desc').get();

  const  provas = provasSnap.docs.map(doc => ({
    id: doc.id,
    ...doc.data() as any
  }));
  return { cursoId: courseId, provas };
}

async getProvasArquivadasDoCurso(instrutorUid:string,courseId:string){
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();
  
  if(!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid){
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  if(courseDoc.data()?.deleted){
    throw new NotAcceptableException('Curso arquivado')
  }

  const provasSnap = await courseRef.collection(this.provasSubCollection).where('deleted','==',true).
  orderBy('createdAt','desc').get();

   const provas = provasSnap.docs.map((doc) => {
    const data = doc.data() as any;
    return {
      id: doc.id,
      ...data,
      arquivadaEm: data.deletedAt?.toDate?.().toISOString?.() ?? null,
    };
  });
  return { cursoId: courseId, provas };
}


// lista TODAS as provas (ativas + arquivadas) para o instrutor
async getTodasProvasDoCurso(instrutorUid: string, courseId: string) {
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();

  if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  if (courseDoc.data()?.deleted) {
    throw new NotAcceptableException('Curso arquivado');
  }

  const provasSnap = await courseRef
    .collection(this.provasSubCollection)
    // sem where de deleted: pega todas
    .orderBy('deleted', 'asc')     
    .orderBy('createdAt', 'desc')  
    .get();

  const provas = provasSnap.docs.map((doc) => {
    const data = doc.data() as any;
    return {
      id: doc.id,
      ...data,
      status: data.deleted ? 'Arquivada' : 'Ativa',
      arquivadaEm: data.deletedAt?.toDate?.().toISOString?.() ?? null,
    };
  });

  return { courseId, provas };
}



// Exibir a prova com o gabarito para o instrutor, tem que ser o dono do curso(Admin)
async getProvaComGabarito(instrutorUid:string,courseId:string,provaId:string,){
const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
const courseDoc =  await courseRef.get();
  
  if(!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid){
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }
  const provaRef = courseRef.collection(this.provasSubCollection).doc(provaId);
  const provaDoc = await provaRef.get();
    if(!provaDoc.exists){
      throw new NotAcceptableException('Prova não encontrado')
    }
    const questoesSnap = await provaRef.collection(this.questaoProvasSubCollection).orderBy('enunciado').get();
    const gabaritosSnap = await provaRef.collection('Gabaritos').get();
    const gabaritosMap = new Map<string,any>();
    gabaritosSnap.docs.forEach((doc)=> gabaritosMap.set(doc.id,doc.data()));

    const questoes = await questoesSnap.docs.map((doc) =>{
      const q = doc.data() as any;
      const g = gabaritosMap.get(doc.id);
      return{
        id:doc.id,
        enunciado: q.enunciado,
        tipo: q.tipo,
        opcoes: q.opcoes,
        respostaCorreta:g?.respostaCorreta ?? null,
        pontuação: g?.pontuação ?? null,
      };
    });
    return {
      prova :{id:provaId,...(provaDoc.data() as any)},
      questoes
    };
}

// Metodo para altera a prova em si(Tem que ser dono do curso)
async updateProva(instrutorUid:string,courseId:string,provaId:string,data:UpdateProvaDto){
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();

  if(!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid){
    throw new NotAcceptableException('Curso não encotrado para este instrutor');
  }
  const provaRef = courseRef.collection(this.provasSubCollection).doc(provaId);
  const provaDoc = await provaRef.get();
    if(!provaDoc.exists){
      throw new NotAcceptableException('Prova não encontrada');
    }

    const payload: any = {...data,updatedAt:new Date()};
    Object.keys(payload).forEach((k)=> payload[k] === undefined && delete payload[k]);
 await provaRef.update(payload);
 const updated = await provaRef.get();
 return {id: updated.id,...updated.data()};
}

// Arquivar prova (soft delete)
async arquivaProva(instrutorUid: string, courseId: string, provaId: string) {
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();

  if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  const provaRef = courseRef.collection(this.provasSubCollection).doc(provaId);
  const provaDoc = await provaRef.get();

  if (!provaDoc.exists) {
    throw new NotAcceptableException('Prova não encontrada');
  }

  const provaData = provaDoc.data() as any;
  if (provaData.deleted) {
    throw new NotAcceptableException('Prova já está arquivada');
  }

  await provaRef.update({
    deleted: true,
    deletedAt: new Date(),
  });

  return { sucesso: 'Prova arquivada' };
}

// Reativar prova arquivada
async reativaProva(instrutorUid: string, courseId: string, provaId: string) {
  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();

  if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  const provaRef = courseRef.collection(this.provasSubCollection).doc(provaId);
  const provaDoc = await provaRef.get();

  if (!provaDoc.exists) {
    throw new NotAcceptableException('Prova não encontrada');
  }

  const provaData = provaDoc.data() as any;
  if (!provaData.deleted) {
    throw new NotAcceptableException('Prova não está arquivada');
  }

  await provaRef.update({
    deleted: false,
    deletedAt: null,
    reactivatedAt: new Date(),
  });

  return { sucesso: 'Prova reativada' };
}

// Meotodo para deleta a prova no curso (user a tecnica seft delete)
async deleteProva(instrutorUid: string, courseId: string, provaId: string) {
  console.log('deleteProva =>', { instrutorUid, courseId, provaId });

  const courseRef = this.firestore.collection(this.cursosCollection).doc(courseId);
  const courseDoc = await courseRef.get();
  if (!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid) {
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  const provaRef = courseRef.collection(this.provasSubCollection).doc(provaId);
  const provaDoc = await provaRef.get();
  const provaData = provaDoc.data() as any;
  if (!provaData.deleted) {
    throw new NotAcceptableException('A prova precisar estar arquivada antes de ser deletada');
  }


  // 1) apaga subcoleções (Questoes + Gabaritos)
  const deleteSubCollection = async (colName: string) => {
    const colRef = provaRef.collection(colName);
    const snap = await colRef.get();
    if (snap.empty) return;
    const batch = this.firestore.batch();
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  };

  await deleteSubCollection(this.questaoProvasSubCollection); // 'Questoes'
  await deleteSubCollection('Gabaritos');

  // 2) apaga respostas dessa prova na coleção geral (se existirem)
  const respostasSnap = await this.firestore
    .collection(this.respostasProvasCollection)
    .where('courseId', '==', courseId)
    .where('provaId', '==', provaId) // corrigido
    .get();

  if (!respostasSnap.empty) {
    const batch = this.firestore.batch();
    respostasSnap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }

  // 3) sempre apaga a prova no final
  await provaRef.delete();

  return { sucesso: 'prova deletada' };
}

// Metodo para exibir o boletim do aluno 
async getBoletimDoAluno(userUid:string){
  const snap = await this.firestore.collection(this.matriculasCollection).where('userUid','==',userUid).get();

  if(snap.empty){
    return [];
  }

  return snap.docs.map((doc)=> {
    const data = doc.data() as any;
    return {
     id: doc.id,
      courseId: data.courseId,
      courseTitle: data.courseTitle,
      progressoCurso: data.progressoCurso ?? 0,
      notaAtividades: data.notaAtividades ?? 0,
      notaProvas: data.notaProvas ?? 0,
      notaFinalCurso: data.notaFinalCurso ?? null,
      createdAt: data.createdAt  && typeof data.createdAt.toDate === 'function' ?
      data.createdAt.toDate().toISOString() : null,
    };
  });
}

// Metodo para exibir o Ranking do curso
async getRankingDoCurso(instrutorUid:string,courseId:string){
  const courseDoc = await this.firestore.collection(this.cursosCollection).doc(courseId).get();

  if(!courseDoc.exists || courseDoc.data()?.ownerUid !== instrutorUid){
    throw new NotAcceptableException('Curso não encontrado para este instrutor');
  }

  const snap = await this.firestore.collection(this.matriculasCollection).where('courseId','==',courseId).get();

  if (snap.empty) return[];

  const alunos = await Promise.all(snap.docs.map(async(doc)=>{
    const data = doc.data() as any;
    const userUid = data.userUid;
    const user = await this.firebaseAdminService.getUserByUid(userUid);

    return{
      matriculasId: doc.id,
      userUid,
      nome:user.displayName ?? user.email,
      progressoCurso: data.progressoCurso?? 0,
      notaAtividades : data.notaAtividades ??0,
      notaProva:data.notaProva?? 0,
      notaFinalCurso: data.notaFinalCurso ?? 0,
      createdAt:
      data.createdAt && typeof data.createdAt.toDate === 'function'?
      data.createdAt.toDate().toISOString():null,

    };
  }),
);

alunos.sort((a,b) => (b.notaFinalCurso || 0 ) - (a.notaFinalCurso|| 0));

return alunos.map((a,index)=>({
  posição: index + 1,
  ...a,
}));

}

// Metodo para exibir o boletim dentro do curso(Instrutor pode ver esse boletim mais detalhado e pode ver qualquer boletim aluno)
async getBoletimDetalhadoAlunoCurso(userUid:string,courseId:string){
  const matriculasSnap = await this.firestore.collection(this.matriculasCollection).where('userUid','==',userUid).
  where('courseId','==',courseId).limit(1).get();

  if(matriculasSnap.empty){
    throw new NotAcceptableException('Você não está matriculado neste curso.');
  }

  const matriculasDoc = matriculasSnap.docs[0];
  const mData = matriculasDoc.data() as any;

  const respAtivSnap = await this.firestore.collection(this.respostasAtividadesCollection).where('userUid','==',userUid).
  where('courseId','==',courseId).get();


  const atividades = respAtivSnap.docs.map((doc)=>{
    const d = doc.data() as any;
    return{
      id: d.aulaId,
      atividadeId: d.atividadeId,
      respostaAluno: d.respostaAluno,
      correta: d.correta,
      notaObtida:d.notaObtida?? 0,
      pesoNaNota: d.pesoNaNota ?? 0,
      respondidaEm:
      d.respondidasEm && typeof d.respondidaEm.toDate === 'function' ?
      d.respondidaEm.toDate().toISOString():null,
    };
  });

   const resProvasSnap = await this.firestore.collection(this.respostasProvasCollection).where('userUid','==',userUid).
   where('courseId','==',courseId).get();

   const provas = resProvasSnap.docs.map((doc)=>{
    const d = doc.data() as any;
    return{

      id:doc.id,
      provaId:d.provaId,
      notaObtida: d.notaObtida?? 0,
      pontuaçãoMaxima: d.pontuaçãoMaxima ?? 0,
      respondidaEm: 
      d.respondidasEm && typeof d.respondidasEm.toDate ==='function'?
      d.respondidaEm.toDate().toISOString():null,
      detalhes:d.detalhes ??[],
    };
   });

   return {
    matriculas: {

      id: matriculasDoc.id,
      courseId,
      userUid,
      progressoCurso: mData.progressoCurso ?? 0,
      totalAulas : mData.totalAulas ?? 0,
      aulasConcluidas: mData.aulasConcluidas ?? 0,
      notaAtividades: mData.notaAtividades ?? 0,
      notaProva: mData.notaProva ?? 0,
      notaFinalCurso:mData.notaFinalCurso ?? 0,
      createdAt : 
      mData.createdAt && typeof  mData.createdAt.toDate ==='function'
      ? mData.createdAt.toDate().toISOString() :null,
    },
    atividades,
    provas,
   };
}
}
