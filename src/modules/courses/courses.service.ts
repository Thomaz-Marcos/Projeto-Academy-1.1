import { Injectable, Logger, NotAcceptableException, Controller, NotFoundException, ConflictException, Query } from '@nestjs/common';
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
  private readonly materiasCollection = 'Materia';
  private readonly comentariosSubCollection = 'Comentarios';
  private readonly avaliacaoSubColletction = 'Avaliacoes';

  constructor(private readonly firebaseAdminService: FirebaseAdminService,
    private readonly notificaçãoService : NotificaçãoService,
    private readonly eventEmitter2: EventEmitter2
  ) {}

  private get firestore() {
    return this.firebaseAdminService.getFirebase(); // Metodo que expoe admin.Firestore()
  }

// ✅ Aceita DocumentSnapshot OU QueryDocumentSnapshot
private sanitizeCurso(snap: DocumentSnapshot | QueryDocumentSnapshot): any {
  const data = snap.data()!;
  const { ownerUid, deleted, ...publicData } = data;
  
  return {
    id: snap.id,
    materia: 'Materia'.includes(snap.ref.path) 
      ? snap.ref.parent.parent?.id || 'Geral' 
      : 'Geral',
    ...publicData
  };

  
}
private getComentariosCollection(courseId:string,aulaId?:string){
  if(aulaId){
    return this.firestore.collection(this.cursosCollection).doc(courseId).
    collection(this.aulasSubCollection).doc(aulaId).collection(this.comentariosSubCollection);
  } else {
    return this.firestore.collection(this.cursosCollection).doc(courseId).collection(this.comentariosSubCollection);
  }
}

private getAvaliacoesCollection(courseId:string,aulaId?: string){
  if(aulaId){
    return this.firestore.collection(this.cursosCollection).doc(courseId).
    collection(this.aulasSubCollection).doc(aulaId).collection(this.avaliacaoSubColletction);
  }else{
    return this.firestore.collection(this.cursosCollection).doc(courseId).collection(this.avaliacaoSubColletction);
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
    const { Materia, ...courseData } = data;

    await this.firestore
      .collection(this.materiasCollection)
      .doc(Materia)
      .set({ nome: Materia, createdAt: new Date() }, { merge: true });

    const payload: any = {
      ...courseData,
      ownerUid,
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

    const docRef = await this.firestore
      .collection(this.materiasCollection)
      .doc(Materia)
      .collection(this.cursosCollection)
      .add(payload);

    await docRef.update({ id: docRef.id });

    this.logger.log(`Curso criado ${docRef.id} em ${Materia} por ${ownerUid}`);
  
    const snap = await docRef.get();
    return this.sanitizeCurso(snap);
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

    // 1. Busca TUDO
    const snapshot = await this.firestore.collectionGroup('Cursos').get();
    
    // 2. Procura só pelo ID (sem validar dono ainda)
    const docAlvo = snapshot.docs.find(d => d.id === courseId);

    if (!docAlvo) {
        this.logger.error(`❌ ERRO: ID ${courseId} não existe!`);
        this.logger.log(`📜 IDs disponíveis: ${snapshot.docs.map(d => d.id).join(', ')}`);
        throw new NotAcceptableException('Curso não encontrado (ID incorreto)');
    }

    const dados = docAlvo.data();
    this.logger.log(`✅ ID achado! Owner: ${dados.ownerUid} | Deleted: ${dados.deleted}`);

    // 3. Validações com LOGS
    if (dados.deleted) {
        throw new NotAcceptableException('ERRO: Curso JÁ está arquivado/deletado!');
    }

    if (role !== 'ADMIN' && dados.ownerUid !== instrutorUid) {
        this.logger.error(`⛔ PERMISSÃO: Token(${instrutorUid}) ≠ Banco(${dados.ownerUid})`);
        throw new NotAcceptableException('ERRO: Curso não pertence a este usuário!');
    }

    
    const rootArquivado = this.firestore.collection(this.arquivadosCollection).doc(courseId);
    const batch = this.firestore.batch();

    // Move Curso
    batch.set(rootArquivado.collection('Cursos').doc(courseId), dados, { merge: true });

    // Move Aulas
    const aulasSnap = await docAlvo.ref.collection(this.aulasSubCollection).get();
    for (const aula of aulasSnap.docs) {
        batch.set(rootArquivado.collection('Aulas').doc(aula.id), aula.data()!, { merge: true });
        
        // Move Atividades
        const ativSnap = await aula.ref.collection(this.atividadeSubCollection).get();
        ativSnap.docs.forEach(at => {
             batch.set(
                rootArquivado.collection('Aulas').doc(aula.id).collection(this.atividadeSubCollection).doc(at.id),
                at.data()!, { merge: true }
            );
        });
    }

    // Move Provas
    const provasSnap = await docAlvo.ref.collection(this.provasSubCollection).get();
    for (const prova of provasSnap.docs) {
        batch.set(rootArquivado.collection('Provas').doc(prova.id), prova.data()!, { merge: true });
    }

    await batch.commit();

    // Soft Delete na origem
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

    // Busca na estrutura: Arquivados/[ID]/Cursos/[ID]
    const arquivadoRootRef = this.firestore.collection(this.arquivadosCollection).doc(courseId);
    const cursoRef = arquivadoRootRef.collection('Cursos').doc(courseId);
    const cursoSnap = await cursoRef.get();

    if (!cursoSnap.exists) {
        throw new NotAcceptableException('Curso não encontrado nos arquivados');
    }

    const dados = cursoSnap.data()!;

    // Validação de Dono
    if (role !== 'ADMIN' && dados.ownerUid !== ownerUid) {
        throw new NotAcceptableException('Este curso arquivado não pertence a você');
    }

    // Define o destino (Origem)
    const materiaNome = dados.Materia || dados.materia;
    if (!materiaNome) throw new NotAcceptableException('Curso sem Matéria definida');

    const destinoRef = this.firestore
        .collection(this.materiasCollection)
        .doc(materiaNome)
        .collection(this.cursosCollection)
        .doc(courseId);

    const batch = this.firestore.batch();

    // Reativa o curso
    const dadosReativados = {
        ...dados,
        deleted: false,
        deletedAt: null,
        published: true,
        reactivatedAt: new Date()
    };

    batch.set(destinoRef, dadosReativados);

    // Move Aulas
    const aulasSnap = await arquivadoRootRef.collection('Aulas').get();
    for (const aula of aulasSnap.docs) {
        batch.set(destinoRef.collection(this.aulasSubCollection).doc(aula.id), aula.data());
        
        const ativSnap = await aula.ref.collection(this.atividadeSubCollection).get();
        ativSnap.docs.forEach(at => {
            batch.set(
                destinoRef.collection(this.aulasSubCollection).doc(aula.id)
                    .collection(this.atividadeSubCollection).doc(at.id),
                at.data()
            );
        });
    }

    // Move Provas
    const provasSnap = await arquivadoRootRef.collection('Provas').get();
    for (const prova of provasSnap.docs) {
        batch.set(destinoRef.collection(this.provasSubCollection).doc(prova.id), prova.data());
        
        const qSnap = await prova.ref.collection(this.questaoProvasSubCollection).get();
        qSnap.docs.forEach(q => {
            batch.set(
                destinoRef.collection(this.provasSubCollection).doc(prova.id)
                    .collection(this.questaoProvasSubCollection).doc(q.id),
                q.data()
            );
        });
    }

    await batch.commit();

    // Limpeza dos Arquivados (mesma lógica do delete)
    await this.deletaCursoArquivado(courseId, ownerUid, role);

    return { sucesso: true, message: 'Curso reativado com sucesso!' };
}

 private async deletaCursoArquivado(courseId: string, ownerUid: string, role: Role) {
    this.logger.log(` DELETE ARQUIVADO: ID=${courseId}`);

    // O curso está em: Arquivados/[ID]/Cursos/[ID]
    const arquivadoRootRef = this.firestore.collection(this.arquivadosCollection).doc(courseId);
    const cursoRef = arquivadoRootRef.collection('Cursos').doc(courseId);
    const cursoSnap = await cursoRef.get();

    if (!cursoSnap.exists) {
        throw new NotAcceptableException('Curso não encontrado nos arquivados');
    }

    const dados = cursoSnap.data();

    // Validação de Dono
    if (role !== 'ADMIN' && dados?.ownerUid !== ownerUid) {
        throw new NotAcceptableException('Sem permissão para deletar este arquivo');
    }

    // --- LIMPEZA COMPLETA ---
    
    // 1. Apagar Aulas e suas Atividades
    const aulasSnap = await arquivadoRootRef.collection('Aulas').get();
    for (const aula of aulasSnap.docs) {
        const ativSnap = await aula.ref.collection(this.atividadeSubCollection).get();
        await Promise.all(ativSnap.docs.map(d => d.ref.delete()));
        await aula.ref.delete();
    }

    // 2. Apagar Provas e suas Questões
    const provasSnap = await arquivadoRootRef.collection('Provas').get();
    for (const prova of provasSnap.docs) {
        const qSnap = await prova.ref.collection(this.questaoProvasSubCollection).get();
        await Promise.all(qSnap.docs.map(d => d.ref.delete()));
        await prova.ref.delete();
    }

    // 3. Apagar o documento do Curso dentro da subcoleção
    await cursoRef.delete();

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
    // 1) evita matrícula duplicada (Mantém igual)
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

    // 2) BUSCA O CURSO (Correção do Erro de Path)
    // Como não sabemos a Matéria, buscamos todos os cursos e achamos o ID certo no código.
    const allCoursesSnap = await this.firestore.collectionGroup('Cursos').get();
    
    // Filtra em memória para encontrar o documento com o ID correto
    const courseDoc = allCoursesSnap.docs.find(doc => doc.id === courseId);

    if (!courseDoc) {
      throw new NotAcceptableException('Curso não encontrado');
    }

    const courseData = courseDoc.data();
    
    // Validação extra: Se o curso estiver deletado (soft delete)
    if (courseData.deleted) {
       throw new NotAcceptableException('Este curso não está disponível para matrículas');
    }

    const courseTitle = courseData.titulo ?? courseData.nome ?? courseData.title;
    const instrutorUid = courseData.ownerUid;

    // 3) carrega dados do aluno e instrutor
    const aluno = await this.firebaseAdminService.getUserByUid(userUid);
    const instrutor = await this.firebaseAdminService.getUserByUid(instrutorUid);

    // 4) conta aulas (USANDO A REFERÊNCIA CORRETA QUE ACHAMOS)
    const aulasSnap = await courseDoc.ref // Aqui usamos o doc achado, que tem o caminho certo!
      .collection(this.aulasSubCollection)
      .get();

    const totalAulas = aulasSnap.size;

    // 5) monta matrícula (Mantém igual)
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
      notaAtividades: 0,
      notaProvas: 0,
      deleted:false,
      createdAt: new Date(),
    };

    Object.keys(payload).forEach(
      (k) => payload[k] === undefined && delete payload[k],
    );

    const docRef = await this.firestore
      .collection(this.matriculasCollection)
      .add(payload);

    // Notificação de matricula confirmada
    try {
      const tokenSnap = await this.firestore
        .collection('UserNotificationTokens')
        .doc(userUid)
        .get();
      const token = (tokenSnap.data() as any)?.token;

      if (token) {
        await this.notificaçãoService.sendToToken(token, {
          title: 'Matrícula confirmada',
          body: `Você foi matriculado no curso ${courseTitle}`,
          data: { courseId },
        });
      }
    } catch (e) {
      this.logger.warn('Falha ao enviar notificação de matricula', e as any);
    }

    return { sucesso: true, id: docRef.id, ...payload };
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

    // Cria a aula
    const aulasRef = courseRef.collection(this.aulasSubCollection);
    const payload: any = { ...data, createdAt: new Date() };
    Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

    const docRef = await aulasRef.add(payload);
    
    // IMPORTANTE: Salva o ID na aula para permitir buscas futuras
    await docRef.update({ id: docRef.id });

    const snap = await docRef.get();
    return { id: docRef.id, ...snap.data() };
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

    this.eventEmitter2.emit('aula.concluida', { userUid, courseId });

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
    const provaIn = await this.firestore.collectionGroup('Cursos').where('id','==',courseId.trim()).limit(1).get()

    if(provaIn.empty){
      throw new NotAcceptableException('Curso não encontrado')
    }
    const provaDoc = provaIn.docs[0];
    const provaData = provaDoc.data() as any;

    if(provaData.ownerUid !== instrutorUid){
      throw new NotAcceptableException('Permissão negada.Apenas o instrutor dono do curso pode cria provas.')
    }

    const payload: any ={
      ...data,
      courseId:courseId,
      createdAt:new Date(),
      updatedAt:new Date(),
      deleted:false,
      questoesCount:0
    }

    Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

    const provaRef = await provaDoc.ref.collection(this.provasSubCollection).add(payload);

    await provaRef.update({id:provaRef.id});

    return {
      id:provaRef.id,
      ...payload,
      messagem:'Prova criada com sucesso'
    };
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
    throw new NotAcceptableException('Curso não encontrado para este instrutor');}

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

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  }

  // Lista os cursos dentro de uma matéria específica
  async getCoursesByMateria(materia: string) {
    const snapshot = await this.firestore
      .collection(this.materiasCollection)
      .doc(materia)
      .collection('Cursos')
      .where('published', '==', true)
      .where('deleted', '==', false) // Só pega não deletados
      .get();

    if (snapshot.empty) return [];

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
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
        createdAt : new Date(),
        updatedAt: new Date(),
        isEdited : false,
        deleted: false,
      };
      Object.keys(payload).forEach(k => payload[k] === undefined && delete payload[k]);

      const docRef = await comentariosRef.add(payload);
      return {id:docRef.id,...payload};
  }

  async getComentarios(courseId:string,aulaId?:string,limit:number = 20){
    const comentariosRef = this.getComentariosCollection(courseId,aulaId);

    const snap = await comentariosRef.where('deleted','==',false).orderBy('createdAt','desc').
    limit(limit).get();

    return snap.docs.map(doc =>({
      id: doc.id,
      ...doc.data()
    }));
  }

   async editarComentario(courseId:string,aulaId:string | null,comentarioId:string,userUid:string,data:UpdateComentarioDto){
    const comentariosRef = this.getComentariosCollection(courseId,aulaId || undefined);

    const docRef = comentariosRef.doc(comentarioId);
    const doc  = await docRef.get();

    if(!doc.exists) throw new NotAcceptableException('Comentários não encontrado')

    if(doc.data()?.userUid !== userUid){
      throw new NotAcceptableException('Sem permissão');
    }

    await docRef.update({
      ...data,
      updatedAt : new Date(),
      isEdited: true
    });
    return {id:comentarioId,...data};
   }

   async deletaComentario(courseId:string,aulaId:string | null,comentarioId:string,userUid:string,role:string){
    const comentariosRef = this.getComentariosCollection(courseId,aulaId || undefined);
    
    const docRef = comentariosRef.doc(comentarioId);
    const doc  = await docRef.get();

    if(!doc.exists) throw new NotAcceptableException('Comentários não encontrado')

    if(doc.data()?.userUid !== userUid){
      throw new NotAcceptableException('Sem permissão');
    }

    await docRef.update({
      deleted: true , deletedAt : new Date()
    });
    return {sucesso: true};
   }
    
}
