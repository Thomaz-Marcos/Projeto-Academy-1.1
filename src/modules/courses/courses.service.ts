import { Injectable, Logger, NotAcceptableException, Controller, NotFoundException, ConflictException, Query, ForbiddenException } from '@nestjs/common';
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
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DocumentData, DocumentSnapshot, QueryDocumentSnapshot,FieldPath } from 'firebase-admin/firestore';
import { CreateComentarioDto, UpdateComentarioDto } from './dto/comentarios.dto';
import { firestore } from 'firebase-admin';
import { isBIC } from 'class-validator';
import { UserRecord } from 'firebase-admin/auth';


@Injectable()
export class CoursesService {
  matriculasUserCourse(uid: string, courseId: string) {
    throw new Error('Method not implemented.');
  }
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
  private readonly materiasCollection = 'Materia';
  private readonly comentariosSubCollection = 'Comentarios';
  private readonly avaliacaoSubColletction = 'Avaliacoes';
  private readonly FeedbacksCollection ='Feedbacks';
  private readonly cursoFeedSubCollection = 'CursoFeed';
  private readonly aulaFeedSubCollection = 'AulaFeed';

  constructor(private readonly firebaseAdminService: FirebaseAdminService,
    private readonly notificaçãoService : NotificaçãoService,
    private readonly eventEmitter2: EventEmitter2
  ) {}

  private get firestore() {
    return this.firebaseAdminService.getFirebase(); // Metodo que expoe admin.Firestore()
  }

private sanitizeCurso(snap: DocumentSnapshot | QueryDocumentSnapshot): any {
  const data = snap.data() || {};
  
  const { ownerUid, deleted, ...rest } = data;

  const formattedData = Object.keys(rest).reduce((acc, key) => {
    const value = rest[key];
    
    if (value && typeof value === 'object' && typeof value.toDate === 'function') {
      acc[key] = value.toDate(); // 
    } else {
      acc[key] = value;
    }
    return acc;
  }, {});
  return {
    id: snap.id,
    materia: snap.ref.path.includes(this.materiasCollection) 
      ? snap.ref.parent.parent?.id || 'Geral' 
      : 'Geral',
    ...formattedData,
    professor: data.professor|| 'Instrutor desconhecido',
  };
}

private getComentariosCollection(courseId:string,aulaId?:string){
  const feedbackRoot = this.firestore.collection(this.FeedbacksCollection).doc(courseId);
  if(aulaId){
    return feedbackRoot.collection(this.aulaFeedSubCollection).doc(aulaId).collection(this.comentariosSubCollection);

  }else{ return feedbackRoot.collection(this.cursoFeedSubCollection).doc('Geral').collection(this.comentariosSubCollection);
  }
} 

private getAvaliacoesCollection(courseId:string,aulaId?: string){
  const feedbackRoot = this.firestore.collection(this.FeedbacksCollection).doc(courseId);
  if(aulaId){
    return feedbackRoot.collection(this.aulaFeedSubCollection).doc(aulaId).collection(this.avaliacaoSubColletction);
  }else{
    return feedbackRoot.collection(this.cursoFeedSubCollection).doc('Geral').collection(this.avaliacaoSubColletction);
  }
}

 private async atualizarMediaAvaliacoes(
    courseId: string,
    aulaId: string | undefined,
    novaNota: number
  ) {
    // Define qual documento será atualizado (Curso ou Aula)
    let docRef: FirebaseFirestore.DocumentReference;

    if (aulaId) {
      // Atualiza a AULA
      docRef = this.firestore
        .collection(this.cursosCollection)
        .doc(courseId)
        .collection(this.aulasSubCollection)
        .doc(aulaId);
    } else {
      // Atualiza o CURSO
      docRef = this.firestore.collection(this.cursosCollection).doc(courseId);
    }

    await this.firestore.runTransaction(async (transaction) => {
      const doc = await transaction.get(docRef);
      if (!doc.exists) return; // Documento não existe mais

      const data = doc.data() as any;

      // Recupera valores atuais (ou inicia com 0)
      const mediaAtual = data.mediaAvaliacoes || 0;
      const totalAvaliacoes = data.totalAvaliacoes || 0;

      // Cálculo incremental da nova média
      // Fórmula: ((média * total) + novaNota) / (total + 1)
      const novoTotal = totalAvaliacoes + 1;
      const novaMedia = ((mediaAtual * totalAvaliacoes) + novaNota) / novoTotal;

      // Arredonda para 1 casa decimal (ex: 4.7)
      const mediaArredondada = Math.round(novaMedia * 10) / 10;

      transaction.update(docRef, {
        mediaAvaliacoes: mediaArredondada,
        totalAvaliacoes: novoTotal,
        updatedAt: new Date(), // Atualiza data de modificação
      });
    });
  }

    // cria curso
   async createCourses(ownerUid: string, data: createCoursesDto) {
    const { Materia,slung,...courseData } = data;

    await this.firestore
      .collection(this.materiasCollection)
      .doc(Materia)
      .set({ nome: Materia, createdAt: new Date() }, { merge: true });

      const courseId = slung ? slung :this.firestore.collection('_').doc().id;

      const courseRef = this.firestore.collection(this.materiasCollection).doc(Materia).collection
      (this.cursosCollection).doc(courseId);

      if(slung){
        const docSnap = await courseRef.get();
        if(docSnap.exists){
          throw new NotAcceptableException(`Já tem um curso com o ID'${slung}' nesta matéria.`);
        }
      }

      const UserRecord = await this.firebaseAdminService.getUserByUid(ownerUid);
      const professor = UserRecord.displayName  || UserRecord.email || 'Instrutor'

    const payload: any = {
      ...courseData,
      id:courseId,
      ownerUid,
      professor,
      Materia,
      published: data.published ?? true,
      totalAulas: data.totalAulas ?? 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    Object.keys(payload).forEach((key) => {
      if (payload[key] === undefined) {
        delete (payload as any)[key];
      }
    });

   await courseRef.set(payload);

  this.logger.log(`Curso criado${courseId} em ${Materia} por ${ownerUid}`);

  const snap = await courseRef.get();
  return this.sanitizeCurso(snap);
  }

     
  // exibir quais curso o estudante está matriculado
  async getCoursesByuser(userUid: string) {
  // 1. Busca todas as matrículas do aluno
  const matriculasSnap = await this.firestore
    .collection(this.matriculasCollection)
    .where('userUid', '==', userUid)
    .where('deleted', '!=', true) 
    .get();

  if (matriculasSnap.empty) {
    return [];
  }

  const courseIds = matriculasSnap.docs.map(
    (doc) => (doc.data() as any).courseId
  );

  const uniqueIds = [...new Set(courseIds)];

  const coursesPromises = uniqueIds.map(async (cId) => {
    
    // Busca globalmente onde está esse curso
    const query = await this.firestore.collectionGroup(this.cursosCollection)
      .where('id', '==', cId)
      .limit(1)
      .get();

    if (query.empty) return null; // Curso pode ter sido deletado

    const doc = query.docs[0];
    const data = doc.data();

    return {
      id: doc.id,
      titulo: data.titulo,
      descricao: data.descricao,
      capa: data.capa,
    };
  });

  // 3. Aguarda todas as buscas e filtra os nulos
  const coursesResults = await Promise.all(coursesPromises);

  return coursesResults.filter((c) => c !== null);
}


  async updateCourses(courseId: string, ownerUid: string, data: UpdateCoursesDto, role: Role) {
    const query = await this.firestore.collectionGroup(this.cursosCollection)
      .where('id', '==', courseId)
      .limit(1)
      .get();

    if (query.empty) {
      throw new NotAcceptableException('Curso não encontrado (Verifique se o índice foi criado no Firebase).');
    }

    const docRef = query.docs[0];
    const courseData = docRef.data();

    // Validação de Segurança
    if (courseData.ownerUid !== ownerUid && role !== 'ADMIN') {
      throw new NotAcceptableException('Sem permissão para alterar este curso.');
    }

    // Atualiza
    await docRef.ref.update({
      ...data,
      updatedAt: new Date()
    });
    
    return { id: courseId, message: 'Curso atualizado com sucesso' };
  }


   // Arquiva um curso 
 async arquivaCourses(instrutorUid: string, courseId: string, role: Role) {
    this.logger.log(`🕵️ DEBUG ARQUIVA: ID=${courseId} | User=${instrutorUid}`);
    const snapshot = await this.firestore.collectionGroup('Cursos')
        .where('id', '==', courseId)
        .limit(1)
        .get();
    
    if (snapshot.empty) {
        this.logger.error(`❌ ERRO: ID ${courseId} não encontrado.`);
        throw new NotAcceptableException('Curso não encontrado.');
    }

    const docAlvo = snapshot.docs[0];
    const dados = docAlvo.data();

    this.logger.log(`✅ ID achado! Owner: ${dados.ownerUid} | Deleted: ${dados.deleted}`);

    // 2. Validações
    if (dados.deleted) {
        throw new NotAcceptableException('ERRO: Curso JÁ está arquivado!');
    }

    // Verifique se no banco é 'instrutorUid' ou 'ownerUid'
    const donoDoCurso = dados.ownerUid || dados.instrutorUid;
    if (role !== 'ADMIN' && donoDoCurso !== instrutorUid) {
        throw new ForbiddenException('ERRO: Curso não pertence a este usuário!');
    }

    const rootArquivado = this.firestore.collection(this.arquivadosCollection).doc(courseId);
    const batch = this.firestore.batch();

    // 3. Move Curso
    batch.set(rootArquivado,{...dados,arquivadoEm:new Date(),status:'Arquivado'},{merge:true})

    // 4. Move Aulas e Atividades
    const aulasSnap = await docAlvo.ref.collection(this.aulasSubCollection).get();
    for (const aula of aulasSnap.docs) {
        const aulaRefArq = rootArquivado.collection('Aulas').doc(aula.id);
        batch.set(aulaRefArq, aula.data(), { merge: true });
        
        const ativSnap = await aula.ref.collection(this.atividadeSubCollection).get();
        ativSnap.docs.forEach(at => {
             batch.set(
                aulaRefArq.collection(this.atividadeSubCollection).doc(at.id),
                at.data(), { merge: true }
            );
        });
    }

    // 5. Move Provas COMPLETO (Incluindo Questões e Gabaritos)
    const provasSnap = await docAlvo.ref.collection(this.provasSubCollection).get();
    for (const prova of provasSnap.docs) {
        const provaRefArq = rootArquivado.collection('Provas').doc(prova.id);
        batch.set(provaRefArq, prova.data(), { merge: true });

        // Move Questões
        const questoesSnap = await prova.ref.collection(this.questaoProvasSubCollection).get();
        questoesSnap.docs.forEach(q => {
            batch.set(
                provaRefArq.collection(this.questaoProvasSubCollection).doc(q.id),
                q.data(), { merge: true }
            );
        });

        // Move Gabaritos
        const gabaritosSnap = await prova.ref.collection('Gabaritos').get();
        gabaritosSnap.docs.forEach(g => {
            batch.set(
                provaRefArq.collection('Gabaritos').doc(g.id),
                g.data(), { merge: true }
            );
        });
    }

    await batch.commit();

    // 6. Soft Delete na origem (ISSO FAZ SUMIR DA LISTA)
    await docAlvo.ref.update({ 
        deleted: true, 
        deletedAt: new Date(),
        published: false 
    });

    return { sucesso: true, message: 'Curso arquivado com sucesso' };
}


  //Deleta um curso
  async deletaCourses(id: string, ownerUid: string, role: Role) {
  this.logger.log(`🗑️ DELETE: ${id}`);
  
  // ✅ Mesma lógica update - collectionGroup
  const snapshot = await this.firestore.collectionGroup('Cursos').get();
  const doc = snapshot.docs.find(d => 
    d.id === id && 
    d.data().ownerUid === ownerUid && 
    d.data().deleted  // ← DEVE estar deletado primeiro!
  );
  
  if (!doc) throw new NotAcceptableException('Curso não encontrado ou não arquivado');
  
  await doc.ref.delete();
  return { sucesso: true, message: 'Curso deletado' };
}


// Reativa um curso 
 async reativaCourse(courseId: string, ownerUid: string, role: Role) {
    this.logger.log(`♻️ REATIVAR: ID=${courseId}`);

    // 1. Busca direto na raiz da coleção Arquivados
    const arquivadoRootRef = this.firestore.collection(this.arquivadosCollection).doc(courseId);
    const cursoSnap = await arquivadoRootRef.get();

    if (!cursoSnap.exists) {
        throw new NotAcceptableException('Curso não encontrado nos arquivados');
    }

    const dados = cursoSnap.data()!;

    // 2. Validações e Define Destino
    if (role !== 'ADMIN' && dados.ownerUid !== ownerUid) {
        throw new NotAcceptableException('Este curso arquivado não pertence a você');
    }

    const materiaNome = dados.Materia || dados.materia;
    if (!materiaNome) throw new NotAcceptableException('Curso sem Matéria definida');

    const destinoRef = this.firestore
        .collection(this.materiasCollection)
        .doc(materiaNome)
        .collection(this.cursosCollection)
        .doc(courseId);

    const batch = this.firestore.batch();

    // 3. Copia Dados Principais
    const dadosReativados = {
        ...dados,
        deleted: false,
        deletedAt: null,
        published: true,
        reactivatedAt: new Date()
    };
    batch.set(destinoRef, dadosReativados);
    
    // AULAS
    const aulasSnap = await arquivadoRootRef.collection('Aulas').get();
    for (const aula of aulasSnap.docs) {
        const destinoAula = destinoRef.collection(this.aulasSubCollection).doc(aula.id);
        batch.set(destinoAula, aula.data());

        const ativSnap = await aula.ref.collection(this.atividadeSubCollection).get();
        ativSnap.forEach(at => {
            batch.set(destinoAula.collection(this.atividadeSubCollection).doc(at.id), at.data());
        });
    }

    // PROVAS
    const provasSnap = await arquivadoRootRef.collection('Provas').get();
    for (const prova of provasSnap.docs) {
        const destinoProva = destinoRef.collection(this.provasSubCollection).doc(prova.id);
        batch.set(destinoProva, prova.data());

        const qSnap = await prova.ref.collection(this.questaoProvasSubCollection).get();
        qSnap.forEach(q => {
            batch.set(destinoProva.collection(this.questaoProvasSubCollection).doc(q.id), q.data());
        });
        
        // GABARITOS
        const gSnap = await prova.ref.collection('Gabaritos').get();
        gSnap.forEach(g => {
            batch.set(destinoProva.collection('Gabaritos').doc(g.id), g.data());
        });
    }

    await batch.commit();

    // 5. Apaga do Arquivo
    await this.deletaCursoArquivado(courseId, ownerUid, role); // Certifique-se que este método apaga a raiz

    return { sucesso: true, message: 'Curso reativado com sucesso!' };
}


 private async deletaCursoArquivado(courseId: string, ownerUid: string, role: Role) {
    this.logger.log(`🗑️ DELETE ARQUIVADO: ID=${courseId}`);

    // 1. Busca na Raiz (Novo Padrão)
    const arquivadoRootRef = this.firestore.collection(this.arquivadosCollection).doc(courseId);
    let cursoSnap = await arquivadoRootRef.get();
    
    // Fallback: Se não achar na raiz, tenta na subcoleção (para cursos velhos)
    let cursoRef = arquivadoRootRef;
    
    if (!cursoSnap.exists) {
         // Tenta achar na subcoleção antiga
         const oldCursoRef = arquivadoRootRef.collection('Cursos').doc(courseId);
         const oldSnap = await oldCursoRef.get();
         if(oldSnap.exists){
             cursoSnap = oldSnap;
             cursoRef = oldCursoRef; // Marca para deletar o doc certo no final
         } else {
             throw new NotAcceptableException('Curso não encontrado nos arquivados (Delete)');
         }
    }

    const dados = cursoSnap.data();

    // Validação de Dono
    if (role !== 'ADMIN' && dados?.ownerUid !== ownerUid) {
        throw new NotAcceptableException('Sem permissão para deletar este arquivo');
    }

    const aulasSnap = await arquivadoRootRef.collection('Aulas').get();
    const batch = this.firestore.batch(); // Otimização com Batch
    
    for (const aula of aulasSnap.docs) {
        const ativSnap = await aula.ref.collection(this.atividadeSubCollection).get();
        ativSnap.docs.forEach(d => batch.delete(d.ref));
        batch.delete(aula.ref);
    }
    await batch.commit(); // Executa lote de aulas

    // 2. Apagar Provas e suas subcoleções
    const provasSnap = await arquivadoRootRef.collection('Provas').get();
    const batchProvas = this.firestore.batch();
    
    for (const prova of provasSnap.docs) {
        const qSnap = await prova.ref.collection(this.questaoProvasSubCollection).get();
        qSnap.docs.forEach(d => batchProvas.delete(d.ref));
        
        const gSnap = await prova.ref.collection('Gabaritos').get();
        gSnap.docs.forEach(d => batchProvas.delete(d.ref));
        
        batchProvas.delete(prova.ref);
    }
    await batchProvas.commit(); // Executa lote de provas
    if (cursoRef.path !== arquivadoRootRef.path) {
        await cursoRef.delete(); // Apaga doc da subcoleção 'Cursos'
    }

    // 4. Apagar o documento raiz (container)
    await arquivadoRootRef.delete();

    return { sucesso: true, message: 'Curso excluído permanentemente dos arquivos.' };
}


// Exclusivo para ADMIN limpar cursos arquivados
async adminForceDeleteArquivado(courseId: string, adminUid: string, role: Role) {
  
  // TRAVA DE SEGURANÇA: Só passa se for ADMIN mesmo
  if (role !== 'ADMIN') {
    this.logger.warn(`Tentativa de delete não-admin por ${adminUid}`);
    throw new NotAcceptableException('Apenas Administradores podem deletar cursos arquivados definitivamente.');
  }

  this.logger.warn(`ADMIN DELETE: Curso ${courseId} sendo apagado por Admin ${adminUid}`);
  return this.deletaCursoArquivado(courseId, adminUid, role);
}



      // lista os cursos publicados 
 async getAllPublished() {
  const snapshot = await this.firestore
    .collectionGroup('Cursos')
    .where('published', '==', true)
    .where('deleted', '==', false)
    .get();
  
  return snapshot.docs.map(doc => this.sanitizeCurso(doc));
}

  // lista os alunos de um curso

async getAlunosDoCurso(instrutorUid: string, courseId: string) {
  let courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
    .where('id', '==', courseId)
    .limit(1)
    .get();

  let courseDoc: any;

  if (!courseQuery.empty) {
    courseDoc = courseQuery.docs[0];
  } else {
    const arquivadoRef = this.firestore
      .collection(this.arquivadosCollection)
      .doc(courseId)
      .collection('Cursos')
      .doc(courseId);
      
    courseDoc = await arquivadoRef.get();
  }

  // 2. Validação de Segurança
  if (!courseDoc || !courseDoc.exists) {
     throw new NotFoundException('Curso não encontrado');
  }
  
  const courseData = courseDoc.data ? courseDoc.data() : courseDoc;
  
  // Verifica dono (suporta ownerUid ou instrutorUid)
  if (courseData.ownerUid !== instrutorUid && courseData.instrutorUid !== instrutorUid) {
    throw new ForbiddenException('Acesso negado: Você não é o instrutor deste curso.');
  }

  // 3. Busca Matrículas (Leitura rápida)
  const snap = await this.firestore
    .collection(this.matriculasCollection)
    .where('courseId', '==', courseId)
    .where('deleted', '!=', true)
    .orderBy('userName') 
    .get();
  const alunos = snap.docs.map((doc) => {
    const data = doc.data() as any;
    
    return {
      id: doc.id,
      userUid: data.userUid,
      courseId: data.courseId,
      
      // Usa os dados cacheados na matrícula (Rápido!)
      nome: data.userName || 'Aluno sem nome', 
      email: data.userEmail || 'Email oculto', // Se você salvou email na matrícula
      
      // Adicionamos dados de progresso para o instrutor ver
      progresso: data.progressoCurso ?? 0,
      notaFinal: data.notaFinalCurso ?? '-'
    };
  });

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
  const docRef = await this.firestore.collectionGroup('Cursos').get();
  const snap = docRef.docs.find(d=>d.id === courseId);

  if (!snap) {
    throw new NotAcceptableException('Curso não encontrado');
  }

  const  payload = {
    ownerUid: novoInstrutorUid,
    updatedAt: new Date(),
  };

  await snap.ref.update(payload);
  return { id: snap.id , ...snap.data(),...payload};
 }


  // Faz a matricula em um curso
  async matricularAluno(userUid: string, courseId: string) {
    // 1. Evita Matrícula Duplicada
    const snap = await this.firestore
      .collection(this.matriculasCollection)
      .where('userUid', '==', userUid)
      .where('courseId', '==', courseId)
      .limit(1)
      .get();

    if (!snap.empty) {
      const existingData = snap.docs[0].data();
      if (existingData.deleted) {
        throw new ConflictException(
          'Você já teve uma matrícula neste curso. Entre em contato com o suporte para reativar.'
        );
      }
      // Retorno suave (ou você pode lançar erro ConflictException)
      return { sucesso: false, message: 'Usuário já está matriculado neste curso' };
    }
    const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
      .where('id', '==', courseId)
      .limit(1)
      .get();

    if (courseQuery.empty) {
      throw new NotFoundException('Curso não encontrado');
    }

    const courseDoc = courseQuery.docs[0];
    const courseData = courseDoc.data();

    // Validação: Não permitir matrícula em cursos arquivados/deletados
    if (courseData.deleted) {
      throw new NotAcceptableException('Este curso não está disponível para novas matrículas');
    }
    const aluno = await this.firebaseAdminService.getUserByUid(userUid);
    
    const instrutorUid = courseData.ownerUid || courseData.instrutorUid;
    let instrutorName = 'Instrutor do Curso';
    
    if (instrutorUid) {
      try {
        const instrutor = await this.firebaseAdminService.getUserByUid(instrutorUid);
        instrutorName = instrutor.displayName || instrutor.email || 'Instrutor';
      } catch (e) {
        this.logger.warn(`Instrutor ${instrutorUid} não encontrado no Auth.`);
      }
    }

    // 4. Monta o Objeto da Matrícula
    const payload: any = {
      userUid,
      userName: aluno.displayName || aluno.email,
      instrutorUid,
      instrutorName,
      courseId,
      courseTitle: courseData.titulo || courseData.nome || courseData.title,
      totalAulas: courseData.totalAulas || 0,
      
      // Controle de Progresso
      aulasConcluidas: 0,
      progressoCurso: 0,
      notaFinalCurso: null,
      notaAtividades: 0,
      notaProvas: 0,
      status: 'ATIVO',
      deleted: false,
      createdAt: new Date(),
    };

    // Remove campos undefined para não sujar o banco
    Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

    const docRef = await this.firestore.collection(this.matriculasCollection).add(payload);

    try {
      const tokenSnap = await this.firestore
        .collection('UserNotificationTokens')
        .doc(userUid)
        .get();
      
      const tokenData = tokenSnap.data();
      const token = tokenData?.token; 

      if (token) {
        await this.notificaçãoService.sendToToken(token, {
          title: 'Matrícula Confirmada! 🎓',
          body: `Bem-vindo ao curso ${payload.courseTitle}. Bons estudos!`,
          data: { courseId, type: 'matricula_nova' }
        });
      }
    } catch (e) {
      this.logger.warn('Falha ao enviar notificação de matrícula', e as any);
    }

    return { 
      sucesso: true, 
      id: docRef.id, 
      message: 'Matrícula realizada com sucesso',
      ...payload 
    };
  }

// lista  as aulas dentro que tem no curso para o aluno
async getCourseAulasForUser(userUid: string, courseId: string) {
  // 1. Verifica Matrícula (Mantém igual)
  const matriculaSnap = await this.firestore
    .collection(this.matriculasCollection)
    .where('userUid', '==', userUid)
    .where('courseId', '==', courseId)
    .where('deleted', '!=', true)
    .limit(1)
    .get();

  if (matriculaSnap.empty) {
    throw new NotAcceptableException('Você não está matriculado neste curso');
  }
  const matriculaData = matriculaSnap.docs[0].data() as any;

  // 2. BUSCA O CURSO (Correção de Path)
  const allCoursesSnap = await this.firestore.collectionGroup('Cursos').get();
  const courseDoc = allCoursesSnap.docs.find(doc => doc.id === courseId);

  if (!courseDoc) {
    throw new NotAcceptableException('Curso não encontrado');
  }

  const courseData = courseDoc.data() as any;

  // 3. BUSCA AULAS (Usando a referência correta encontrada)
  const aulasSnap = await courseDoc.ref // <--- O segredo está aqui!
    .collection(this.aulasSubCollection)
    .orderBy('ordem')
    .get();

  const aulas = aulasSnap.docs.map((doc) => {
    // ... mapeamento das aulas (mantém igual) ...
    const data = doc.data() as any;
    const createdAt = data.createAt && typeof data.createAt.toDate === 'function'
        ? data.createAt.toDate().toISOString()
        : null;

    return {
      id: doc.id,
      titulo: data.titulo,
      descricao: data.descrição,
      ordem: data.ordem,
      tipo: data.tipo,
      linkConteudo: data.pdfUrl || data.videoUrl || data.liveUrl || null,
      criadaEm: createdAt,
    };
  });

  return {
    curso: {
      id: courseId,
      titulo: courseData.title ?? courseData.nome ?? courseData.titulo, // Garante pegar o título certo
      progresso: matriculaData.progressoCurso ?? 0,
      totalAulas: matriculaData.totalAulas ?? aulas.length,
      aulasConcluidas: matriculaData.aulasConcluidas ?? 0,
      notaFinalCurso: matriculaData.notaFinalCurso ?? null,
    },
    aulas,
  };
}

// Metodo para criar aula no curso 
      async createAulas(instrutorUid: string, userRole: string, courseId: string, data: createAulasDto) {
    const query = await this.firestore.collectionGroup(this.cursosCollection)
      .where('id', '==', courseId)
      .limit(1)
      .get();

    if (query.empty) {
      throw new NotAcceptableException('Curso não encontrado.');
    }

    const courseDoc = query.docs[0];
    const courseData = courseDoc.data() as any;

    // Validação de Dono
    if (courseData.ownerUid !== instrutorUid && userRole !== 'ADMIN') {
      throw new NotAcceptableException('Sem permissão neste curso.');
    }

    const courseRef = courseDoc.ref;
    
    // Verifica Limite de Aulas
    const totalAulas = courseData.totalAulas ?? 0;
    // Otimização: count() é mais barato que baixar todas as aulas
    const countSnap = await courseRef.collection(this.aulasSubCollection).count().get();
    const aulasCriadas = countSnap.data().count;

    if (totalAulas > 0 && aulasCriadas >= totalAulas) {
      throw new NotAcceptableException('Número máximo de aulas atingido');
    }

    let aulaId:string;
    if(data.slung){
      aulaId = data.slung;
    }else{
      aulaId = this.firestore.collection('_').doc().id;
    }

    const aulaRef = courseRef.collection(this.aulasSubCollection).doc(aulaId);

    if(data.slung){
      const check = await aulaRef.get();
      if(check.exists){
        throw  new ConflictException(`Já existe uma aula com o ID '${data.slung}' .`);
      }
    }

    const payload: any = {
      ...data,
      id:aulaId,
      createdAt :new Date()
    };

    delete payload.slung;
    Object.keys(payload).forEach((k) => payload[k] ===undefined && delete payload[k]);


    await aulaRef.set(payload);
    return{id:aulaId,...payload};
  }


// Metodo para altera aula no curso
  async updateAula(courseId: string, aulaId: string, data: any, ownerUid: string, role: string) {
    const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
      .where('id', '==', courseId)
      .limit(1)
      .get();

    if (courseQuery.empty) {
      throw new NotFoundException('Curso não encontrado.');
    }

    const courseDoc = courseQuery.docs[0];
    const courseData = courseDoc.data();

    // 2. Segurança
    if (courseData.ownerUid !== ownerUid && role !== 'ADMIN') {
      throw new NotAcceptableException('Sem permissão.');
    }

    // 3. Acessa a Aula dentro do curso encontrado
    const aulaRef = courseDoc.ref.collection(this.aulasSubCollection).doc(aulaId);
    
    const aulaSnap = await aulaRef.get();
    if (!aulaSnap.exists) {
      throw new NotFoundException('Aula não encontrada.');
    }

    // 4. Atualiza
    await aulaRef.update({
      ...data,
      updatedAt: new Date()
    });

    return { id: aulaId, message: 'Aula atualizada' };
  }

// Marca uma aula como concluída e atualiza automaticamente o progressoCurso
async concluirAula(userUid: string, courseId: string, aulaId: string) {
  if (!aulaId || typeof aulaId !== 'string') {
    throw new NotAcceptableException('Aula inválida');
  }
  const result = await this.firestore.runTransaction(async (transaction) => {
    // 1.1) Busca a Matrícula
    const matriculasRef = this.firestore.collection(this.matriculasCollection);
    const snap = await transaction.get(
      matriculasRef
        .where('userUid', '==', userUid)
        .where('courseId', '==', courseId)
        .limit(1),
    );

    if (snap.empty) {
      throw new NotAcceptableException('Você não está matriculado neste curso');
    }

    const docRef = snap.docs[0].ref;
    const data = snap.docs[0].data() as any;
    const aulasConcluidasIds = (data.aulasConcluidasIds ?? []).filter(Boolean) as string[];

    if (aulasConcluidasIds.includes(aulaId)) {
        
        return {
            sucesso: true,
            progressoCurso: data.progressoCurso ?? 0,
            aulasConcluidas: aulasConcluidasIds.length,
            totalAulas: data.totalAulas ?? 0,
            mensagem: 'Aula já estava concluída',
        };
    }

    const totalAulas = data.totalAulas ?? 1; 
    const novasConcluidasIds = [...aulasConcluidasIds, aulaId];
    const aulasConcluidas = novasConcluidasIds.length;
    
    const progressoCurso = Math.min(100, Math.round((aulasConcluidas / totalAulas) * 100));

    transaction.update(docRef, {
      aulasConcluidasIds: novasConcluidasIds,
      aulasConcluidas,
      progressoCurso,
      updatedAt: new Date()
    });
    const progressoRef = docRef.collection('ProgressoAulas').doc(aulaId);
    transaction.set(progressoRef, {
        concluido: true,
        concluidoEm: new Date(),
        aulaId: aulaId
    });
    return {
      sucesso: true,
      progressoCurso,
      aulasConcluidas,
      totalAulas,
    };
  });

  try {
    const tokenSnap = await this.firestore
      .collection('UserNotificationTokens')
      .doc(userUid)
      .get();
      
    const tokenData = tokenSnap.data();
    const token = tokenData?.token;

    if (token) {
      await this.notificaçãoService.sendToToken(token, {
        title: 'Aula Concluída! ✅',
        body: 'Parabéns, você completou mais uma etapa.',
        data: { courseId, aulaId, type: 'aula_concluida' },
      });
    }
  } catch (e) {
    this.logger.warn('Falha ao enviar notificação de aula concluída', e as any);
  }

  return result;
}


// metodo para deleta aula no curso
async deletaAula(instrutorUId: string, role:string, courseId: string, aulaId: string){
  
 const cursoDe = await this.firestore.collectionGroup(this.cursosCollection).where('id',"==",courseId).limit(1).get()

 if (cursoDe.empty){
  throw new NotAcceptableException('Curso não encontrado.');
 }
   const cursoDoc = cursoDe.docs[0];
   const cursoData = cursoDoc.data() as any

   if(cursoData.ownerUid !== instrutorUId && role!=='ADMIN'){
    throw new NotAcceptableException('Sem permissão para deleta esse curso.');
   }
    const aulaRef = cursoDoc.ref.collection(this.aulasSubCollection).doc(aulaId);

    const aulaSnap = await aulaRef.get();
    if(!aulaSnap.exists){
      throw new NotAcceptableException('Aula não encontrada');
    }
    await aulaRef.delete();


    return { sucesso : true,mensagem: 'Aula deletada'};
  }



//criar uma atividade dentro de uma aula 
async createAtividade(instrutorUId:string,courseId:string,aulaId:string,data:CreateAtividadeDto,){
 const atiIn = await this.firestore.collectionGroup('Cursos').where('id','==',courseId.trim()).limit(1).get()

 if(atiIn.empty) 
  throw new NotAcceptableException('Curso não encontrado');
  const atiDoc = atiIn.docs[0];

  if(atiDoc.data().ownerUid !==instrutorUId) 
    throw new NotAcceptableException('Permissão negada');

  const aulaRef = atiDoc.ref.collection(this.aulasSubCollection).doc(aulaId)
  const aulaSnap = await aulaRef.get();
  if(!aulaSnap.exists) throw new NotAcceptableException('Aula não encotrada');

  let atividadeId:string;

  if(data.slung){
    atividadeId = data.slung;
  }else{
    atividadeId = this.firestore.collection('_').doc().id;
  }
  const atividadeRef = aulaRef.collection(this.atividadeSubCollection).doc(atividadeId)

  if(data.slung){
    const check =await atividadeRef.get()
      if(check.exists){
        throw new ConflictException(`Já existe uma atividade com o ID '${data.slung}' nesta aula.`);
      }
  }

   const payload = {
    ...data,
    id:atividadeId,
    createdAt: new Date()
   };

   delete payload.slung;
   Object.keys(payload).forEach(k => payload[k] === undefined && delete payload[k]);

   await atividadeRef.set(payload);
   return payload;


}
  //atualizar atividade dentro de uma aula

async updateAtividade(
  instrutorUid: string, 
  courseId: string,
  aulaId: string,
  atividadeId: string,
  data: UpdateAtividadeDto
) {
  // 1) Busca o curso globalmente pois ele está aninhado em Matérias
  const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
    .where('id', '==', courseId)
    .limit(1)
    .get();

  if (courseQuery.empty) {
    throw new NotFoundException('Curso não encontrado');
  }

  const courseDoc = courseQuery.docs[0];
  const courseData = courseDoc.data();
  if (courseData.ownerUid !== instrutorUid) {
    throw new ForbiddenException('Você não tem permissão para alterar atividades deste curso');
  }

  // 3) Cria as referências relativas ao documento do curso encontrado
  const aulaRef = courseDoc.ref.collection(this.aulasSubCollection).doc(aulaId);
  const aulaDoc = await aulaRef.get();

  if (!aulaDoc.exists) {
    throw new NotFoundException('Aula não encontrada');
  }

  const atividadeRef = aulaRef.collection(this.atividadeSubCollection).doc(atividadeId);
  const atividadeDoc = await atividadeRef.get();

  if (!atividadeDoc.exists) {
    throw new NotFoundException('Atividade não encontrada');
  }

  // 4) Prepara o payload (removendo undefined)
  const payload: any = { 
    ...data, 
    updatedAt: new Date() // Corrigi 'updateAt' para 'updatedAt' (padrão comum)
  };
  
  Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

  // 5) Atualiza
  await atividadeRef.update(payload);
  
  // Retorna os dados atualizados
  const updated = await atividadeRef.get();
  return { id: updated.id, ...updated.data() };
}

// deleta uma atividade dentro da aula 

async deleteAtividade(
  instrutorUid: string,
  courseId: string,
  aulaId: string,
  atividadeId: string,
) {
  // 1) Busca o curso globalmente (pois está dentro de Materias)
  const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
    .where('id', '==', courseId)
    .limit(1)
    .get();

  if (courseQuery.empty) {
    throw new NotFoundException('Curso não encontrado');
  }

  const courseDoc = courseQuery.docs[0];

  // 2) Valida se é o dono do curso
  if (courseDoc.data().ownerUid !== instrutorUid) {
    throw new ForbiddenException('Você não tem permissão para alterar este curso');
  }

  // 3) Monta a referência relativa
  const aulaRef = courseDoc.ref.collection(this.aulasSubCollection).doc(aulaId);
  const aulaDoc = await aulaRef.get();

  if (!aulaDoc.exists) {
    throw new NotFoundException('Aula não encontrada');
  }

  const atividadeRef = aulaRef.collection(this.atividadeSubCollection).doc(atividadeId);
  const snap = await atividadeRef.get();

  if (!snap.exists) {
    throw new NotFoundException('Atividade não encontrada');
  }

  // 4) DELETA DIRETO (Sem verificar se estava arquivada)
  await atividadeRef.delete();
  
  return { sucesso: true, message: 'Atividade deletada permanentemente' };
}

  // lista as atividade de uma aula 

 async getAtividadesDaAula(userUid: string,role:string,courseId: string, aulaId: string) {

  const matriculaSnap = await this.firestore
    .collection(this.matriculasCollection)
    .where('userUid', '==', userUid)
    .where('courseId', '==', courseId).where('deleted','!=',true)
    .limit(1)
    .get();

    const isAluno = !matriculaSnap.empty;
  if (!isAluno && role !=='ADMIN' && role !='Instrutor') {
    throw new NotAcceptableException('Você não está matriculado neste curso');
  }

  const aulaRef = await this.firestore.collectionGroup('Cursos').where('id', '==', courseId.trim()).limit(1).get();

   if(aulaRef.empty) throw new NotAcceptableException('Curso não encotrado');
   
    const cursoDoc = aulaRef.docs[0];
    const cursoData = cursoDoc.data();
    const ownerUid = cursoData.ownerUid;

    const aulaRed = cursoDoc.ref.collection(this.aulasSubCollection).doc(aulaId);
    const aulaDoc = await aulaRed.get();
    
    if(!aulaDoc.exists){
      throw new NotAcceptableException('Aula não encontrada');
    }

    const atividadeSnap = await aulaRed.collection(this.atividadeSubCollection)
    .orderBy('ordem').get();

    const atividades = atividadeSnap.docs.map((doc) =>{
      const data = doc.data() as any;

      const verResponda = (userUid === ownerUid) || (role ==='ADMIN');
      if(!verResponda){
        delete data.respostaCorreta;
      }

      return{
        id:doc.id,
        ...data,
      };
    });

    return{
      aula: {
        id:aulaId,
        ...(aulaDoc.data() as any),
      },
      atividades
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
  const matriculaSnap = await this.firestore
    .collection(this.matriculasCollection)
    .where('userUid', '==', userUid)
    .where('courseId', '==', courseId)
    .where('deleted', '!=', true) 
    .limit(1)
    .get();

  if (matriculaSnap.empty) {
    throw new NotAcceptableException('Você não está matriculado neste curso');
  }

  const matriculaRef = matriculaSnap.docs[0].ref;
  const matriculaData = matriculaSnap.docs[0].data() as any;
  const respostaAnteriorSnap = await this.firestore
    .collection(this.respostasAtividadesCollection)
    .where('userUid', '==', userUid)
    .where('atividadeId', '==', atividadeId)
    .limit(1)
    .get();

  if (!respostaAnteriorSnap.empty) {
    throw new ConflictException(
      'Você já realizou esta atividade. Solicite ao instrutor uma nova tentativa.',
    );
  }
  const courseQuery = await this.firestore.collectionGroup('Cursos')
     .where('id', '==', courseId)
     .limit(1)
     .get();

  if (courseQuery.empty) {
     throw new NotFoundException('Curso não encontrado');
  }

  const courseDoc = courseQuery.docs[0];
  const atividadeRef = courseDoc.ref
    .collection(this.aulasSubCollection).doc(aulaId)
    .collection(this.atividadeSubCollection).doc(atividadeId);

  const atividadeDoc = await atividadeRef.get();
  if (!atividadeDoc.exists) {
    throw new NotFoundException('Atividade não encontrada');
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
  
    correta = null; 
    notaObtida = 0; 
  }

  // Prepara o objeto para salvar
  const payload: any = {
    userUid,
    matriculaId: matriculaSnap.docs[0].id,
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

  // Limpa campos undefined
  Object.keys(payload).forEach(
    (k) => payload[k] === undefined && delete payload[k],
  );

  const respRef = await this.firestore
    .collection(this.respostasAtividadesCollection)
    .add(payload);

  const notaAtividadesAtual = matriculaData.notaAtividades ?? 0;
  const novaNotaAtividades = notaAtividadesAtual + (notaObtida * pesoNaNota);

  const notaProvas = matriculaData.notaProvas ?? 0;

  // Cálculo da média final (Exemplo: 40% Atividades + 60% Provas)
  const notaFinalCurso =
    Math.round((novaNotaAtividades * 0.4 + notaProvas * 0.6) * 100) / 100;

  await matriculaRef.update({
      notaAtividades: novaNotaAtividades,
      notaFinalCurso,
  });
  try {
    const tokenSnap = await this.firestore.collection('UserNotificationTokens').doc(userUid).get();
    const token = (tokenSnap.data() as any)?.token;

    if (token) {
      await this.notificaçãoService.sendToToken(token, {
        title: 'Atividade Entregue',
        body: `Sua resposta foi registrada. ${correta !== null ? (correta ? 'Você acertou!' : 'Resposta incorreta.') : 'Aguardando correção.'}`,
        data: { courseId, aulaId, atividadeId },
      });
    }
  } catch (e) {
    this.logger.warn('Falha ao enviar notificação de atividade', e as any);
  }

  return { id: respRef.id, ...payload };
}

 // Cria a prova dentro do curso 
   async createProva(instrutorUid:string,courseId:string,data:CreateProvaDto){
    const provaIn = await this.firestore.collectionGroup('Cursos').where('id','==',courseId.trim()).limit(1).get()

    if(provaIn.empty){
      throw new NotAcceptableException('Curso não encontrado')
    }
    const provaDoc = provaIn.docs[0];
    const provaData = provaDoc.data() as any;

    if(provaData.ownerUid !== instrutorUid){
      throw new NotAcceptableException('Permissão negada.Apenas o instrutor dono do curso pode cria provas.')
    }

    let provaId: string

    if(data.slung){
      provaId = data.slung;
    }else{
      provaId = this.firestore.collection('_').doc().id;
    }

    const provaRef = provaDoc.ref.collection(this.provasSubCollection).doc(provaId);

    if(data.slung){
      const check = await provaRef.get();

      if(check.exists){
        throw new ConflictException(` Já existe uma prova com ID '${data.slung} .'`);
      }
    }

    const payload: any ={
      ...data,
      id:provaId,
      courseId:courseId,
      createdAt:new Date(),
      updatedAt: new Date(),
      deleted:false,
      questoesCount:0
    };


    delete payload.slung;

    Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

    await provaRef.set(payload);

    return{
      id:provaId,
      ...payload,
      messagem : 'Prova criada com sucesso'
    };
  }

   //Criar questoes dentro da prova para o curso

   async CreateQuestaoProva(
  instrutorUid: string,
  courseId: string,
  provaId: string,
  data: CreateQuestaoProvaDto,
) {
  // 1) BUSCA CORRETA (Usando collectionGroup)
  const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
    .where('id', '==', courseId)
    .limit(1)
    .get();

  if (courseQuery.empty) {
    throw new NotFoundException('Curso não encontrado');
  }

  const courseDoc = courseQuery.docs[0];

  // 2) VALIDAÇÃO DE PERMISSÃO
  if (courseDoc.data().ownerUid !== instrutorUid) {
    throw new ForbiddenException('Você não tem permissão para alterar este curso');
  }

  // 3) REFERÊNCIAS RELATIVAS (Usando courseDoc.ref)
  const provaRef = courseDoc.ref.collection(this.provasSubCollection).doc(provaId);
  const provaDoc = await provaRef.get();

  if (!provaDoc.exists) {
    throw new NotFoundException('Prova não encontrada');
  }

  // 4) CRIA A QUESTÃO (Visível ao aluno)
  const questoesRef = provaRef.collection(this.questaoProvasSubCollection);

  const questaoPayload: any = {
    enunciado: data.enunciado,
    tipo: data.tipo,
    opcoes: data.opcoes ?? [],
    createdAt: new Date(),
  };

  // Limpeza de undefined
  Object.keys(questaoPayload).forEach(
    (k) => questaoPayload[k] === undefined && delete questaoPayload[k],
  );

  const questaoDocRef = await questoesRef.add(questaoPayload);

  const gabaritosRef = provaRef.collection('Gabaritos');
  
  const gabaritoPayload: any = {
    questaoId: questaoDocRef.id,  
    respostaCorreta: data.respostaCorreta,
    pontuacaoMaxima: data.pontuacaoMaxima, 
    pesoNaNota: data.pesoNaNota ?? 1,
    createdAt: new Date(),
  };

  Object.keys(gabaritoPayload).forEach(
    (k) => gabaritoPayload[k] === undefined && delete gabaritoPayload[k],
  );

  await gabaritosRef.doc(questaoDocRef.id).set(gabaritoPayload);

  // Retorna apenas os dados da questão (sem o gabarito)
  const snap = await questaoDocRef.get();
  return { id: questaoDocRef.id, ...snap.data() };
}

// Exibir a prova para o aluno 
async getProvaParaAluno(userUid: string, courseId: string, provaId: string) {
  // 1) VERIFICA MATRÍCULA
  const matriculasSnap = await this.firestore
    .collection(this.matriculasCollection)
    .where('userUid', '==', userUid)
    .where('courseId', '==', courseId)
    .where('deleted', '!=', true)
    .limit(1)
    .get();

  if (matriculasSnap.empty) {
    throw new NotAcceptableException('Você não está matriculado neste curso');
  }

  // 2) BUSCA O CURSO (Correção com collectionGroup)
  const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
    .where('id', '==', courseId)
    .limit(1)
    .get();

  if (courseQuery.empty) {
    throw new NotFoundException('Curso não encontrado');
  }

  const courseDoc = courseQuery.docs[0];

  // 3) BUSCA A PROVA
  const provaRef = courseDoc.ref.collection(this.provasSubCollection).doc(provaId);
  const provaDoc = await provaRef.get();

  if (!provaDoc.exists) {
    throw new NotFoundException('Prova não encontrada');
  }

  const provaData = provaDoc.data() as any;

  // --- TRAVA DE PRÉ-REQUISITO DE AULA ---
  // O instrutor define qual aula precisa estar pronta antes de liberar a prova
  if (provaData.requisitoAulaId) {
    
    // Busca na coleção onde você salva o progresso do aluno
    // (Ajuste o nome 'AndamentoAulas' para o nome real da sua coleção de progresso)
    const progressoSnap = await this.firestore
      .collection('AndamentoAulas') 
      .where('userUid', '==', userUid)
      .where('courseId', '==', courseId)
      .where('aulaId', '==', provaData.requisitoAulaId)
      .where('concluido', '==', true) // Garante que terminou
      .limit(1)
      .get();

    if (progressoSnap.empty) {
      throw new ForbiddenException(
        'Você precisa concluir as aulas anteriores antes de iniciar esta prova.'
      );
    }
  }
  // ---------------------------------------

  // (Removida a verificação if (provaData.deleted) conforme pedido)

  // 4) BUSCA AS QUESTÕES (Sem Gabarito)
  const questoesSnap = await provaRef
    .collection(this.questaoProvasSubCollection)
    .get();

  const questoes = questoesSnap.docs.map((doc) => {
    const qData = doc.data();
    return {
      id: doc.id,
      enunciado: qData.enunciado,
      tipo: qData.tipo,
      opcoes: qData.opcoes, // Envia as opções
      // NÃO envia a respostaCorreta (segurança)
    };
  });

  return {
    prova: { 
      id: provaId, 
      titulo: provaData.titulo,
      descricao: provaData.descricao,
      duracaoMinutos: provaData.duracaoMinutos,
      requisitoAulaId: provaData.requisitoAulaId
    },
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

// Exibir a prova com o gabarito para o instrutor, tem que ser o dono do curso(Admin)
async getProvaComGabarito(
  instrutorUid: string,
  courseId: string,
  provaId: string,
) {
  const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
    .where('id', '==', courseId)
    .limit(1)
    .get();

  if (courseQuery.empty) {
    throw new NotFoundException('Curso não encontrado');
  }
  const courseDoc = courseQuery.docs[0];
  const courseData = courseDoc.data();
  if (courseData.ownerUid !== instrutorUid && courseData.instrutorUid !== instrutorUid) {
    throw new ForbiddenException('Acesso negado: Apenas o instrutor pode ver o gabarito.');
  }
  const provaRef = courseDoc.ref.collection(this.provasSubCollection).doc(provaId);
  const provaDoc = await provaRef.get();

  if (!provaDoc.exists) {
    throw new NotFoundException('Prova não encontrada');
  }
  const [questoesSnap, gabaritosSnap] = await Promise.all([
    provaRef.collection(this.questaoProvasSubCollection).orderBy('createdAt').get(), // Ordene por criação se preferir
    provaRef.collection('Gabaritos').get()
  ]);
  const gabaritosMap = new Map<string, any>();
  gabaritosSnap.docs.forEach((doc) => gabaritosMap.set(doc.id, doc.data()));
  const questoes = questoesSnap.docs.map((doc) => {
    const q = doc.data() as any;
    const g = gabaritosMap.get(doc.id);

    return {
      id: doc.id,
      enunciado: q.enunciado,
      tipo: q.tipo,
      opcoes: q.opcoes,
      respostaCorreta: g?.respostaCorreta ?? null,
      pontuacaoMaxima: g?.pontuacaoMaxima ?? 0, 
      pesoNaNota: g?.pesoNaNota ?? 1
    };
  });

  return {
    prova: { 
        id: provaId, 
        ...provaDoc.data() 
    },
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

  // Lista todas as categorias (Ex: "Tecnologia", "Saúde")
async getAllMaterias() {
    const snapshot = await this.firestore
      .collection(this.materiasCollection)
      .get();
      
    if (snapshot.empty) return [];

    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            nome: data.nome, 
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
            
        };
    });
}

  // Lista os cursos dentro de uma matéria específica
  async getCoursesByMateria(materia: string) {
    const snapshot = await this.firestore
      .collection(this.materiasCollection)
      .doc(materia)
      .collection('Cursos') //
      .where('published', '==', true)
      .where('deleted', '==', false)
      .get();

    if (snapshot.empty) return [];
    return snapshot.docs.map((doc) => this.sanitizeCurso(doc));
}

  // mudar o nome da materia 
  async moveCurso(nomeAtual: string, novoNome: string) {
    this.logger.log(`🔄 RENOMEANDO MATÉRIA: ${nomeAtual} -> ${novoNome}`);

    const oldRef = this.firestore.collection(this.materiasCollection).doc(nomeAtual);
    const newRef = this.firestore.collection(this.materiasCollection).doc(novoNome);

    // 1. Verificações iniciais
    const oldSnap = await oldRef.get();
    if (!oldSnap.exists) {
      throw new NotFoundException(`A matéria "${nomeAtual}" não foi encontrada.`);
    }
    
    const newSnap = await newRef.get();
    if (newSnap.exists) {
      throw new ConflictException(`Já existe uma matéria chamada "${novoNome}". Escolha outro nome.`);
    }

    // 2. Cria a Nova Matéria (Copia dados da antiga)
    await newRef.set({
      ...oldSnap.data(),
      nome: novoNome, // Atualiza o campo nome
      id: novoNome,   // Se houver campo ID explicito
      updatedAt: new Date()
    });

    // 3. Migrar Cursos (e suas subcoleções)
    const cursosSnap = await oldRef.collection(this.cursosCollection).get();
    
    // Processa cada curso sequencialmente para evitar sobrecarga
    for (const cursoDoc of cursosSnap.docs) {
      const cursoId = cursoDoc.id;
      const dadosCurso = cursoDoc.data();

      // Referências Antiga e Nova
      const oldCursoRef = oldRef.collection(this.cursosCollection).doc(cursoId);
      const newCursoRef = newRef.collection(this.cursosCollection).doc(cursoId);

      // A. Copia o Curso para a nova matéria
      await newCursoRef.set({
        ...dadosCurso,
        Materia: novoNome, // Atualiza vínculo (Maiúsculo, conforme seu DTO)
        materia: novoNome, // Atualiza vínculo (minúsculo, por garantia)
        updatedAt: new Date()
      });

      // B. Migra AULAS e ATIVIDADES
      const aulasSnap = await oldCursoRef.collection(this.aulasSubCollection).get();
      for (const aula of aulasSnap.docs) {
        // Copia Aula
        await newCursoRef.collection(this.aulasSubCollection).doc(aula.id).set(aula.data());
        
        // Copia Atividades da Aula
        const ativSnap = await aula.ref.collection(this.atividadeSubCollection).get();
        const promisesAtiv = ativSnap.docs.map(ativ => 
          newCursoRef.collection(this.aulasSubCollection).doc(aula.id)
            .collection(this.atividadeSubCollection).doc(ativ.id).set(ativ.data())
        );
        await Promise.all(promisesAtiv);
        const deleteAtivPromises = ativSnap.docs.map(d => d.ref.delete());
        await Promise.all(deleteAtivPromises);
        await aula.ref.delete();
      }

      // C. Migra PROVAS e QUESTÕES
      const provasSnap = await oldCursoRef.collection(this.provasSubCollection).get();
      for (const prova of provasSnap.docs) {
        // Copia Prova
        await newCursoRef.collection(this.provasSubCollection).doc(prova.id).set(prova.data());

        // Copia Questões
        const qSnap = await prova.ref.collection(this.questaoProvasSubCollection).get();
        const promisesQ = qSnap.docs.map(q =>
          newCursoRef.collection(this.provasSubCollection).doc(prova.id)
            .collection(this.questaoProvasSubCollection).doc(q.id).set(q.data())
        );
        await Promise.all(promisesQ);

        // Limpeza Prova antiga
        const deleteQPromises = qSnap.docs.map(d => d.ref.delete());
        await Promise.all(deleteQPromises);
        await prova.ref.delete();
      }

      // D. Apaga o Curso antigo
      await oldCursoRef.delete();
    }

    // 4. Apaga a Matéria antiga (Só o doc pai)
    await oldRef.delete();

    return { 
      success: true, 
      message: `Matéria renomeada com sucesso de "${nomeAtual}" para "${novoNome}". ${cursosSnap.size} cursos migrados.` 
    };
  }

  // Renomear o título de exibição da matéria (Sem mover dados)
async renomearMateria(materiaId: string, novoNome: string) {
  const docRef = this.firestore.collection(this.materiasCollection).doc(materiaId);
  
  const snap = await docRef.get();
  if (!snap.exists) {
    throw new NotAcceptableException('Matéria não encontrada');
  }

  // Apenas atualiza o campo 'nome' ou 'titulo'
  await docRef.update({ 
    nome: novoNome,
    updatedAt: new Date()
  });

  return { sucesso: true, mensagem: `Matéria renomeada para ${novoNome}` };
}


  async criaComentario(userUid:string,data:CreateComentarioDto){
    const matriculasSnap = await this.firestore.collection(this.matriculasCollection).where('userUid','==',userUid).
    where('courseId','==',data.courseId).where('deleted','!=',true).limit(1).get();

     if(matriculasSnap.empty){
      throw new NotAcceptableException('Você não matriculado neste curso');
     }

     const user = await this.firebaseAdminService.getUserByUid(userUid);

     //Vai decide ser o comentario vai ser sobre a aula ou o curso
     const isAula = data.targetTyper === 'aula'
     const aulaId = isAula ? data.targetId : undefined;
  
     let notaParaSalva : number |null = null;

     if(data.avaliação){
      const avaliacoesRef = this.getAvaliacoesCollection(data.courseId,aulaId);
      const avaliacaoExistente = await avaliacoesRef.doc(userUid).get();

      if(avaliacaoExistente.exists){
        throw new NotAcceptableException('Você já enviou uma avaliação para este conteúdo.Apenas comentários são permitidos agora.');
      }else {
        notaParaSalva = data.avaliação;

        await avaliacoesRef.doc(userUid).set({
          nota: data.avaliação,
          createdAt : new Date(),
          username : user.displayName
        });
        await this.atualizarMediaAvaliacoes(data.courseId,aulaId,data.avaliação);
      }
    }
      const comentariosRef = this.getComentariosCollection(data.courseId,aulaId);
      const payload: any = {
        userUid,
        userName: user.displayName ?? user.email,
        userPhoto: user.photoURL ?? null,
        comentario : data.comentario,
        avaliacao : notaParaSalva,
        targetTyper : data.targetTyper,
        courseId:data.courseId,
        aulaId:aulaId ?? null,
        createdAt : new Date(),
        updatedAt: new Date(),
        isEdited : false,
        deleted: false,
      };
      Object.keys(payload).forEach(k => payload[k] === undefined && delete payload[k]);

      const docRef = await comentariosRef.add(payload);
      return {id:docRef.id,...payload};
  }

async getComentarios(courseId: string, aulaId?: string, limit: number = 20) {
    let query = this.firestore.collectionGroup('Comentarios')
        .where('courseId', '==', courseId);
    // NÃO USE .where('deleted'...) AQUI

    if (aulaId) {
        query = query.where('aulaId', '==', aulaId);
    } else {
        query = query.where('targetTyper', '==', 'curso');
    }

    const snapshot = await query
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .get();

    if (snapshot.empty) return [];

    // FILTRA DELETADOS AQUI (no código, não no banco)
    return snapshot.docs
        .filter(doc => doc.data().deleted !== true) // Remove os que têm deleted: true
        .map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt
            };
        });
}


   async editarComentario(courseId:string,aulaId:string | null,comentarioId:string,userUid:string,data:UpdateComentarioDto){
    const comentariosRef = this.getComentariosCollection(courseId,aulaId || undefined);
    const docRef = comentariosRef.doc(comentarioId);
    const doc = await docRef.get();

    if(!doc.exists){
      throw new NotAcceptableException('Comentario não encontrado');
    }
    const docData = doc.data();
    if(docData?.userUid !== userUid){
      throw new NotAcceptableException('Você não tem permissão para editar este comentário');
    }
    await docRef.update({
      comentario:data.comentario,
      updatedAt: new Date(),
      isEdited:true
    });
    return {id:comentarioId,...docData,...data,isEdited:true};
   }


   async deletaComentario(courseId:string,aulaId:string | null,comentarioId:string,userUid:string,role:string){
    const comentariosRef = this.getComentariosCollection(courseId,aulaId || undefined);
  
    const docRef = comentariosRef.doc(comentarioId);
    const doc  = await docRef.get();

    if(!doc.exists) throw new NotAcceptableException('Comentários não encontrado')

      const data= doc.data();
      const isOwner = data?.userUid ===userUid
      const isStaff = ['ADMIN','Instrutor'].includes(role);

    if(!isOwner && !isStaff){
      throw new NotAcceptableException('Sem permissão');
    }

    await docRef.delete();
     
       return {sucesso: true};
   
}
}