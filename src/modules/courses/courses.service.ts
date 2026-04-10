import { Injectable, Logger, NotAcceptableException, Controller, NotFoundException, ConflictException, Query, ForbiddenException, BadRequestException, INestApplication } from '@nestjs/common';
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
import { DocumentData, DocumentSnapshot, QueryDocumentSnapshot,FieldPath, Transaction } from 'firebase-admin/firestore';
import { CreateComentarioDto, UpdateComentarioDto } from './dto/comentarios.dto';
import { firestore } from 'firebase-admin';
import { isBIC } from 'class-validator';
import { UserRecord } from 'firebase-admin/auth';
import * as admin from 'firebase-admin';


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
  
  const { ownerUid, deleted,id,updatedAt,published, ...rest } = data;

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
private sanitizeComentario(doc: QueryDocumentSnapshot | DocumentSnapshot) {
  const data = doc.data() as any;
  
  // Normaliza Datas
  const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt);
  const updatedAt = data.updatedAt?.toDate ? data.updatedAt.toDate() : null;

  return {
    id: doc.id,
    autor: {
      uid: data.userUid,
      nome: data.userName || 'Usuário',
      foto: data.userPhoto || null // Frontend põe avatar default se null
    },
    texto: data.comentario,
    avaliacao: data.avaliacao || null, // Só se tiver nota
    data: createdAt.toISOString(),
    editado: !!data.isEdited,
    editadoEm: updatedAt?.toISOString() || null
    // Sem targetTyper, deleted, _seconds
  };
}




private sanitizeCursoPublico(snap: DocumentSnapshot | QueryDocumentSnapshot): any {
  const data = snap.data() as any;  // ✅ Fix TS
  
   const normalize = (val: any) => (val?.toDate ? val.toDate() : val);
    
  return {
     id: snap.id,
    titulo: normalize(data.titulo || data.title || data.nome || ''),
    descricao: normalize(data.descricao || data.descrição || data.description || ''),
    capa: normalize(data.capa || data.thumbnailUrl || data.imagem || ''), 
    instrutor: normalize(data.instrutor || data.professor || 'Instrutor'),
    duracao: `${normalize(data.totalAulas || 0)}h`,
    avaliacao: normalize(data.avaliacaoMedia || data.avaliacao || 0),
    totalAvaliacoes: normalize(data.totalAvaliacoes || 0)
  };
}


private getComentariosCollection(courseId: string, aulaId?: string) {
    if (aulaId) {
        return this.firestore
            .collection('Feedbacks')
            .doc(courseId)
            .collection('AulaFeed')
            .doc(aulaId)
            .collection('Comentarios');
    }
    return this.firestore
        .collection('Feedbacks')
        .doc(courseId)
        .collection('CursoFeed').doc('Geral').collection('Comentarios');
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
  // ✅ 1. Lista TODOS cursos publicados
  const cursosSnap = await this.firestore
    .collectionGroup(this.cursosCollection)
    .where('deleted', '!=', true)
    .where('published', '==', true)
    .get();

  const minhasMatriculas: any[] = [];

  // ✅ 2. Verifica matrícula em CADA curso (simples!)
  for (const courseDoc of cursosSnap.docs) {
    const courseId = courseDoc.id;
    
    // Busca ANINHADA no curso específico
    const alunosSnap = await this.firestore
      .collection(this.matriculasCollection)
      .doc(courseId)
      .collection('alunos')
      .where('userUid', '==', userUid)
      .where('deleted', '!=', true)
      .limit(1)
      .get();

    if (!alunosSnap.empty) {
      const data = courseDoc.data();
      const materia = courseDoc.ref.parent.parent?.id || 'Geral';
      const matriculaDoc = alunosSnap.docs[0];
      
      minhasMatriculas.push({
        courseId,
        materia,
        matriculaId: matriculaDoc.id,  // "74829"
        titulo: data.titulo || data.nome,
        progresso: matriculaDoc.data().progressoCurso ?? 0
      });
    }
  }

  // ✅ 3. Organiza por matéria
  const materias: Record<string, any[]> = {};

minhasMatriculas.forEach(curso => {
  if (!materias[curso.materia]) materias[curso.materia] = [];
  
  // MUDANÇA AQUI: Empurra o objeto 'curso' inteiro que já tem titulo/progresso
  materias[curso.materia].push(curso); 
});

return {
  materias: Object.entries(materias).map(([materia, cursos]) => ({
    materia,
    totalCursos: cursos.length,
    cursos
  }))
};
 }

private gerarMinhaViewMateriasSync(matriculasDocs: any[]) {
  const materias: Record<string, Array<{courseId: string; matriculaId: string}>> = {};

  matriculasDocs.forEach(doc => {
    const data = doc.data();
    materias[data.materia || 'Geral'] = materias[data.materia || 'Geral'] || [];
    materias[data.materia || 'Geral'].push({
      courseId: data.courseId,
      matriculaId: data.id  // "74829"
    });
  });

  return Object.entries(materias).map(([materia, cursos]) => ({
    materia,
    totalCursos: cursos.length,
    cursos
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
    const snapshot = await this.firestore.collectionGroup('Cursos')
        .where('id', '==', courseId.trim())
        .limit(1)
        .get();
        let cursosDocREf;
        let cursoData

    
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

async deletaCourses(courseId: string, ownerUid: string, role: Role) {
    this.logger.log(`🗑️ DELETE DEFINITIVO: ${courseId} | User: ${ownerUid}`);

    const snapshot = await this.firestore.collectionGroup(this.cursosCollection)
        .where('id', '==', courseId.trim())
        .limit(1)
        .get();

    let docAlvo;
    if (!snapshot.empty) {
        docAlvo = snapshot.docs[0];
    } else {
        const docRef = this.firestore.collection('Cursos').doc(courseId); 
        const doc = await docRef.get();
        if (doc.exists) docAlvo = doc;
    }

    if (!docAlvo) {
        throw new NotFoundException('Curso não encontrado.');
    }

    const data = docAlvo.data();

    if (role !== 'ADMIN' && data.ownerUid !== ownerUid) {
        throw new ForbiddenException('Você não tem permissão para deletar este curso.');
    }
    if (!data.deleted) {
        throw new NotAcceptableException('O curso precisa ser ARQUIVADO antes de ser excluído permanentemente.');
    }

    const arquivadoRef = this.firestore.collection(this.arquivadosCollection).doc(courseId);
    
    const batch = this.firestore.batch();
    batch.delete(docAlvo.ref); 
    batch.delete(arquivadoRef); 
    
    await batch.commit();

    return { sucesso: true, message: 'Curso excluído permanentemente.' };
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
  
  return snapshot.docs.map(doc => this.sanitizeCursoPublico(doc));
}

  // lista os alunos de um curso

   async getAlunosDoCurso(instrutorUid: string, courseId: string) {
    // 1. Busca o Curso (Lógica mantida)
    let courseQuery = await this.firestore
        .collectionGroup(this.cursosCollection)
        .where('id', '==', courseId)
        .limit(1)
        .get();

    let courseDoc;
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

    if (!courseDoc.exists) {
        throw new NotFoundException('Curso não encontrado');
    }

    const courseData = courseDoc.data();
    if (courseData.ownerUid !== instrutorUid && courseData.instrutorUid !== instrutorUid) {
        throw new ForbiddenException('Acesso negado. Você não é o instrutor deste curso.');
    }

    // 2. Busca Matrículas
    const snap = await this.firestore
        .collection(this.matriculasCollection)
        .doc(courseId)
        .collection('alunos')
        .orderBy('userName') 
        .get();

    // 3. Formatação dos Alunos
    const alunos = snap.docs.map((doc) => {
        const data = doc.data();
        
        let statusAluno = 'Ativo';
        if (data.deleted) {
            statusAluno = data.deletedBy === 'ADMIN' ? 'Banido' : 'Cancelado';
        } else if (data.status) {
            statusAluno = data.status; 
        }

        // Tratamento de Data
        let matriculadoEm : string |null = null;
        if (data.createdAt) {
            if (typeof data.createdAt.toDate === 'function') {
                matriculadoEm = data.createdAt.toDate().toISOString();
            } 
            else if (data.createdAt instanceof Date) {
                matriculadoEm = data.createdAt.toISOString();
            }
        }

        return {
            id: doc.id, // ID da Matrícula
            userUid: data.userUid,
            nome: data.userName || 'Aluno sem nome',
            email: data.userEmail || 'Email oculto',
            progresso: Math.round(data.progressoCurso ?? 0), 
            notaFinal: typeof data.notaFinalCurso === 'number' ? data.notaFinalCurso.toFixed(1) : '-',
            aulasConcluidas: data.aulasConcluidas ?? 0,
            status: statusAluno, 
            matriculadoEm: matriculadoEm, 
            isDeleted: !!data.deleted,
            deletedBy: data.deletedBy || null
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

async forceChangeOwner(courseId: string, novoInstrutorUid: string) {
    // 1. Busca o documento
    const cursosSnap = await this.firestore.collectionGroup('Cursos').get();
    const cursoDoc = cursosSnap.docs.find(d => d.id === courseId);

    if (!cursoDoc) {
        throw new NotAcceptableException('Curso não encontrado');
    }

    const payload = {
        ownerUid: novoInstrutorUid,
        updatedAt: new Date(), 
    };

    await cursoDoc.ref.update(payload);
    const cursoData = cursoDoc.data();
    
   
    const toDate = (val: any) => val && val.toDate ? val.toDate().toISOString() : val;

    return {
        success: true,
        message: 'Instrutor alterado com sucesso',
        curso: {
            id: cursoDoc.id,
            titulo: cursoData.titulo || cursoData.title, 
            descricao: cursoData.descricao,
            professor: cursoData.professor, 
            novoOwnerUid: novoInstrutorUid,
            status: cursoData.status,
            published: cursoData.published,
            totalAulas: cursoData.totalAulas,
            createdAt: toDate(cursoData.createdAt),
            updatedAt: new Date().toISOString(), 
        }
    };
}



  // Faz a matricula em um curso
   async matricularAluno(userUid: string, courseId: string) {
    // 1. Evita duplicata (mesmo curso)
    const snap = await this.firestore
      .collection(this.matriculasCollection)
      .doc(courseId)
      .collection('alunos')
      .where('userUid', '==', userUid)
      .limit(1)
      .get();

    if (!snap.empty) {
      const existingData = snap.docs[0].data();
      if (existingData.deleted) {
        throw new ConflictException('Já teve matrícula neste curso. Contate suporte.');
      }
      return { sucesso: false, message: 'Aluno já matriculado!' };
    }

    // 2. Busca curso + matéria
    const courseQuery = await this.firestore.collectionGroup(this.cursosCollection)
      .where('id', '==', courseId).limit(1).get();
      
    if (courseQuery.empty) {
        throw new NotFoundException('Curso não encontrado.');
    }

    const courseDoc = courseQuery.docs[0];
    const courseData = courseDoc.data();
    const materia = courseDoc.ref.parent.parent?.id || 'Geral'; 
    const tituloCurso = courseData.titulo || courseData.nome || 'Curso sem título';

    // 3. Dados do Aluno e Aulas
    const aluno = await this.firebaseAdminService.getUserByUid(userUid);
    
    // Contagem de aulas
    const aulasSnap = await courseDoc.ref.collection('Aulas').count().get();
    const totalAulasReais = aulasSnap.data().count; 

    // 4. Gera ID e Payload
    const matriculaId = Math.floor(10000 + Math.random() * 90000).toString();

    const payload = {
      id: matriculaId,
      userUid,
      userName: aluno.displayName || aluno.email,
      userEmail: aluno.email,
      photoUrl: aluno.photoURL,
      materia,
      totalAulas: totalAulasReais,
      aulasConcluidas: 0,
      progressoCurso: 0,
      status: 'ATIVO',
      deleted: false,
      createdAt: new Date()
    };

    // 5. Salva a Matrícula
    await this.firestore
      .collection(this.matriculasCollection)
      .doc(courseId)
      .collection('alunos')
      .doc(matriculaId)
      .set(payload);
    try {
        await courseDoc.ref.update({
            totalAlunos: admin.firestore.FieldValue.increment(1)
        });
    } catch (error) {
        this.logger.warn(`Não foi possível incrementar totalAlunos no curso ${courseId}: ${error.message}`);
    }

    // 6. Retorno
    return {
      sucesso: true,
      message: "Matrícula realizada com sucesso!",
      matricula: {
        id: matriculaId,
        status: "ATIVO",
        progresso: 0,
        aulasConcluidas: 0,
        data: payload.createdAt.toISOString()
      },
      curso: {
        id: courseId,
        titulo: tituloCurso,
        materia: materia,
        totalAulas: totalAulasReais,
        capa: courseData.capa || courseData.thumbnailUrl || ''
      }
    };
  }

private async gerarMinhaViewMaterias(userUid: string) {
  const snap = await this.firestore
    .collectionGroup('alunos')
    .where('userUid', '==', userUid)
    .where('deleted', '!=', true)
    .get();

  const materias: any = {};
  snap.docs.forEach(doc => {
    const d = doc.data();
    const mat = d.materia || 'Geral';
    const courseId = doc.ref.parent.parent!.id;  // Extrai do path
    if (!materias[mat]) materias[mat] = [];
    materias[mat].push({ courseId, matriculaId: doc.id });
  });

  return Object.entries(materias).map(([materia, cursos]) => ({
    materia,
    totalCursos: (cursos as any[]).length,
    cursos
  }));
}


// lista  as aulas dentro que tem no curso para o aluno
async getCourseAulasForUser(userUid: string, courseId: string) {
  // 1. Verifica matrícula (com validação de erro)
  const matriculaSnap = await this.firestore
    .collection(this.matriculasCollection)
    .doc(courseId)
    .collection('alunos')
    .where('userUid', '==', userUid)
    .where('deleted', '!=', true)
    .limit(1)
    .get();

  if (matriculaSnap.empty) {
    throw new NotAcceptableException('Você não está matriculado neste curso');
  }

  const matriculaData = matriculaSnap.docs[0].data() as any;

  const idsConcluidos: string[] = matriculaData.aulasConcluidasIds || [];

  // 2. Busca info do Curso
  const courseQuery = await this.firestore
    .collectionGroup('Cursos')
    .where('id', '==', courseId)
    .limit(1)
    .get();

  if (courseQuery.empty) {
    throw new NotFoundException('Curso não encontrado');
  }

  const courseDoc = courseQuery.docs[0];
  const courseData = courseDoc.data() as any;

  // 3. Busca Aulas ordenadas
  const aulasSnap = await courseDoc.ref
    .collection(this.aulasSubCollection)
    .orderBy('ordem')
    .get();

  // 4. Formata Aulas com status "concluida"
  const aulas = aulasSnap.docs.map(doc => {
    const data = doc.data() as any;
    
    return {
      id: doc.id,
      titulo: data.titulo || data.title || `Aula ${data.ordem}`,
      descricao: data.descricao || data.description || '',
      ordem: data.ordem || 0,
      tipo: data.tipo || 'VIDEO', // PDF, VIDEO, QUIZ
      conteudo: data.pdfUrl || data.videoUrl || data.linkConteudo || '',
      duracao: data.duracao || '5min',
      // ✅ A MÁGICA: true se o ID estiver na lista da matrícula
      concluida: idsConcluidos.includes(doc.id) 
    };
  });

  // 5. Retorna JSON estruturado
  return {
    curso: {
      id: courseId,
      titulo: courseData.title || courseData.nome || courseData.titulo,
      capa: courseData.capa || courseData.thumbnailUrl || '',
      progresso: matriculaData.progressoCurso ?? 0,
      totalAulas: matriculaData.totalAulas ?? aulas.length,
      aulasConcluidas: matriculaData.aulasConcluidas ?? idsConcluidos.length,
      notaFinal: matriculaData.notaFinalCurso ?? null
    },
    aulas: aulas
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
    // 1. Busca matrícula ANINHADA
    const alunosRef = this.firestore
      .collection(this.matriculasCollection)
      .doc(courseId)
      .collection('alunos')
      .where('userUid', '==', userUid)
      .limit(1);

    const snap = await transaction.get(alunosRef);

    if (snap.empty) {
      throw new NotAcceptableException('Você não está matriculado neste curso');
    }

    const docRef = snap.docs[0].ref;
    const data = snap.docs[0].data() as any;
    
    // Tratamento de array seguro
    const aulasConcluidasIds = Array.isArray(data.aulasConcluidasIds) 
      ? data.aulasConcluidasIds 
      : [];

    // CASO 1: AULA JÁ CONCLUÍDA
    if (aulasConcluidasIds.includes(aulaId)) {
      return {
        sucesso: true,
        message: 'Aula já estava concluída',
        progresso: {
          anterior: data.progressoCurso ?? 0,
          novo: data.progressoCurso ?? 0,
          totalAulas: data.totalAulas ?? 0,
          concluidas: aulasConcluidasIds.length
        },
        aula: {
          id: aulaId,
          status: 'PREVIAMENTE_CONCLUIDA'
        }
      };
    }

    // CASO 2: NOVA CONCLUSÃO
    const totalAulas = data.totalAulas || 1; // Evita divisão por zero
    const novasConcluidasIds = [...aulasConcluidasIds, aulaId];
    const aulasConcluidas = novasConcluidasIds.length;
    
    // Cálculo de progresso (0-100)
    const progressoAnterior = data.progressoCurso ?? 0;
    const progressoCurso = Math.min(100, Math.round((aulasConcluidas / totalAulas) * 100));
    const dataConclusao = new Date();

    // Atualiza Matrícula
    transaction.update(docRef, {
      aulasConcluidasIds: novasConcluidasIds,
      aulasConcluidas,
      progressoCurso,
      updatedAt: dataConclusao
    });

    // Salva histórico específico da aula
    const progressoRef = docRef.collection('ProgressoAulas').doc(aulaId);
    transaction.set(progressoRef, {
      concluido: true,
      concluidoEm: dataConclusao,
      aulaId
    });

    return {
      sucesso: true,
      message: 'Aula concluída com sucesso!',
      progresso: {
        anterior: progressoAnterior,
        novo: progressoCurso,
        totalAulas,
        concluidas: aulasConcluidas
      },
      aula: {
        id: aulaId,
        concluidaEm: dataConclusao.toISOString(),
        status: 'CONCLUIDA_AGORA'
      }
    };
  });

  // Notificação (Assíncrona - fora da transaction)
  this.enviarNotificacaoConclusao(userUid, courseId, aulaId).catch(e => 
    this.logger.warn(`Falha notificação conclusão: ${e.message}`)
  );

  return result;
}

// Helper opcional pra limpar o código principal
private async enviarNotificacaoConclusao(uid: string, courseId: string, aulaId: string) {
  const tokenSnap = await this.firestore.collection('UserNotificationTokens').doc(uid).get();
  const token = (tokenSnap.data() as any)?.token;
  if (token) {
    await this.notificaçãoService.sendToToken(token, {
      title: 'Aula Concluída 🎓',
      body: 'Seu progresso foi atualizado!',
      data: { courseId, aulaId }
    });
  }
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

 async getAtividadesDaAula(userUid: string, role: string, courseId: string, aulaId: string) {
  let matriculaDocRef: FirebaseFirestore.DocumentReference | null = null;
  
  if (role !== 'ADMIN' && role !== 'Instrutor') {
    const matriculaSnap = await this.firestore
      .collection(this.matriculasCollection)
      .doc(courseId)
      .collection('alunos')
      .where('userUid', '==', userUid)
      .where('deleted', '!=', true)
      .limit(1)
      .get();

    if (matriculaSnap.empty) throw new NotAcceptableException('Você não está matriculado neste curso');
    matriculaDocRef = matriculaSnap.docs[0].ref;
  }

  const cursoSnap = await this.firestore.collectionGroup('Cursos')
    .where('id', '==', courseId.trim())
    .limit(1)
    .get();

  if (cursoSnap.empty) throw new NotFoundException('Curso não encontrado');
  
  const cursoDoc = cursoSnap.docs[0];
  const aulaDocRef = cursoDoc.ref.collection(this.aulasSubCollection).doc(aulaId);
  const aulaDoc = await aulaDocRef.get();

  if (!aulaDoc.exists) throw new NotFoundException('Aula não encontrada');
  const aulaData = aulaDoc.data() as any;

  // 3. Busca Atividades
  const atividadeSnap = await aulaDocRef
    .collection(this.atividadeSubCollection)
    .orderBy('ordem')
    .get();

  const respostasMap = new Map<string, any>(); 
  
  if (matriculaDocRef) {
    const respostasSnap = await matriculaDocRef
      .collection('RespostasAtividades')
      .where('aulaId', '==', aulaId)
      .get();
      
    respostasSnap.forEach(doc => respostasMap.set(doc.data().atividadeId, doc.data()));
  }
  const isOwnerOrAdmin = (userUid === cursoDoc.data().ownerUid) || (role === 'ADMIN');

  const atividades = atividadeSnap.docs.map(doc => {
    const data = doc.data() as any;
    const respostaAluno = respostasMap.get(doc.id);
    const respondida = !!respostaAluno;

    if (!isOwnerOrAdmin && !respondida) {
      delete data.respostaCorreta;
    }

    return {
      id: doc.id,
      titulo: data.titulo,
      descricao: data.descricao || data.descrição || '',
      tipo: data.tipo, // Quiz, Texto...
      ordem: data.ordem,
      pontuacaoMaxima: data.pontuacaoMaxima || 0,
      opcoes: data.opcoes, // Se for Quiz
      status: respondida ? 'CONCLUIDA' : 'PENDENTE',
      notaSua: respostaAluno?.notaObtida ?? null,
      tentativas: respostaAluno?.tentativas ?? 0
    };
  });

  return {
    aula: {
      id: aulaId,
      titulo: aulaData.titulo || `Aula ${aulaData.ordem}`,
      descricao: aulaData.descricao || aulaData.descrição || '',
      conteudo: aulaData.pdfUrl || aulaData.videoUrl || aulaData.linkConteudo || '',
      ordem: aulaData.ordem,
      tipo: aulaData.tipo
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
  // 1. Matrícula (já correto)
  const matriculaSnap = await this.firestore
    .collection(this.matriculasCollection)
    .doc(courseId)
    .collection('alunos')
    .where('userUid', '==', userUid)
    .where('deleted', '!=', true)
    .limit(1)
    .get();

  if (matriculaSnap.empty) {
    throw new NotAcceptableException('Você não está matriculado neste curso');
  }

  const matriculaRef = matriculaSnap.docs[0].ref;
  const matriculaData = matriculaSnap.docs[0].data() as any;
  const respostaAnteriorSnap = await matriculaRef
    .collection('RespostasAtividades')  // ← DENTRO!
    .where('atividadeId', '==', atividadeId)
    .limit(1)
    .get();

  if (!respostaAnteriorSnap.empty) {
    throw new ConflictException('Você já realizou esta atividade.');
  }

  // 3. Busca atividade (igual)
  const courseQuery = await this.firestore
    .collectionGroup('Cursos')
    .where('id', '==', courseId)
    .limit(1)
    .get();

  if (courseQuery.empty) {
    throw new NotFoundException('Curso não encontrado');
  }

  const courseDoc = courseQuery.docs[0];
  const atividadeRef = courseDoc.ref
    .collection(this.aulasSubCollection)
    .doc(aulaId)
    .collection(this.atividadeSubCollection)
    .doc(atividadeId);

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

  Object.keys(payload).forEach(k => payload[k] === undefined && delete payload[k]);
  const respRef = await matriculaRef
    .collection('RespostasAtividades')
    .add(payload);

  // Atualiza matrícula (igual)
  const notaAtividadesAtual = matriculaData.notaAtividades ?? 0;
  const novaNotaAtividades = notaAtividadesAtual + (notaObtida * pesoNaNota);
  const notaProvas = matriculaData.notaProvas ?? 0;
  const notaFinalCurso = Math.round((novaNotaAtividades * 0.4 + notaProvas * 0.6) * 100) / 100;

  await matriculaRef.update({
    notaAtividades: novaNotaAtividades,
    notaFinalCurso,
  });

  // Notificação (igual)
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
    this.logger.warn('Falha ao enviar notificação', e as any);
  }

  const gabaritoRevelado = (tipo === 'Quiz' && !correta) ? atividade.respostaCorreta : null;
  return {
  sucesso: true,
  message: correta === true ? 'Parabéns! Resposta correta.' : 'Resposta registrada.',
  resultado: {
    id: respRef.id,
    atividadeId: atividadeId,
    status: correta === null ? 'EM_ANALISE' : (correta ? 'CORRETA' : 'INCORRETA'),
    notaObtida: notaObtida,
    acertou: correta,
    gabarito: gabaritoRevelado, // Mostra a certa se errou (feedback didático)
    respondidaEm: payload.respondidaEm.toISOString()
  },
  progresso: {
    notaAtividades: novaNotaAtividades,
    notaFinalCurso: notaFinalCurso
  }
};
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
  const snap = await questaoDocRef.get();
  return { id: questaoDocRef.id, ...snap.data() };
}

// Exibir a prova para o aluno 
async getProvaParaAluno(userUid: string, courseId: string, provaId: string) {
  // 1. Valida Matrícula
  const matriculaSnap = await this.firestore.collection(this.matriculasCollection)
    .doc(courseId).collection('alunos')
    .where('userUid', '==', userUid).where('deleted', '!=', true).limit(1).get();

  if (matriculaSnap.empty) throw new NotAcceptableException('Não matriculado');

  // 2. Verifica se já respondeu
  const respostaSnap = await matriculaSnap.docs[0].ref
    .collection('RespostasProvas') // Coleção onde salva respostas
    .where('provaId', '==', provaId).limit(1).get();

  const respostaAnterior = !respostaSnap.empty ? respostaSnap.docs[0].data() : null;
  const jaFez = !!respostaAnterior;

  // 3. Busca Prova
  const cursoSnap = await this.firestore.collectionGroup('Cursos').where('id', '==', courseId).limit(1).get();
  const provaRef = cursoSnap.docs[0].ref.collection(this.provasSubCollection).doc(provaId);
  const provaDoc = await provaRef.get();
  
  if (!provaDoc.exists) throw new NotFoundException('Prova não encontrada');
  const provaData = provaDoc.data() as any;

  const questoesSnap = await provaRef.collection(this.questaoProvasSubCollection).get();
  
  let gabaritosMap = new Map();
  if (jaFez) {
    const gabSnap = await provaRef.collection('Gabaritos').get();
    gabSnap.forEach(g => gabaritosMap.set(g.data().questaoId, g.data().respostaCorreta));
  }

  const questoes = questoesSnap.docs.map(doc => {
    const q = doc.data();
    const questaoId = doc.id;
    
    // Base da questão
    const questaoFormatada: any = {
      id: questaoId,
      enunciado: q.enunciado,
      tipo: q.tipo,
      opcoes: q.opcoes,
      pontuacao: q.pontuacaoMaxima || 1
    };

    if (jaFez) {
      const respAluno = respostaAnterior.respostas?.find((r: any) => r.questaoId === questaoId);
      questaoFormatada.suaResposta = respAluno?.resposta || null;
      questaoFormatada.respostaCorreta = gabaritosMap.get(questaoId); // Revela o gabarito
      questaoFormatada.acertou = questaoFormatada.suaResposta === questaoFormatada.respostaCorreta;
    }

    return questaoFormatada;
  });

  return {
    prova: {
      id: provaId,
      titulo: provaData.titulo,
      descricao: provaData.descricao,
      status: jaFez ? 'CONCLUIDA' : 'PENDENTE',
      nota: respostaAnterior?.notaFinal || null,
      duracaoMinutos: provaData.duracaoMinutos || 60
    },
    questoes // Retorna lista normal ou com gabarito
  };
}


// Metodo para o aluno pode responder a prova

// courses.service.ts

async responderProva(userUid: string, courseId: string, provaId: string, data: ResponderProvaDto) {
    this.logger.debug(`🚀 INICIANDO responderProva | User: ${userUid} | Curso: ${courseId} | Prova: ${provaId}`);
    const matriculasSnap = await this.firestore
        .collection(this.matriculasCollection)
        .doc(courseId) 
        .collection('alunos')
        .where('userUid', '==', userUid)
        .where('deleted', '!=', true)
        .limit(1)
        .get();

    if (matriculasSnap.empty) {
        this.logger.warn(`🚫 Nenhuma matrícula ativa encontrada para User: ${userUid} no Curso: ${courseId}`);
        throw new NotAcceptableException('Você não está matriculado neste curso');
    }

    const matriculaDoc = matriculasSnap.docs[0];
    const matriculaRef = matriculaDoc.ref;
    const matriculaId = matriculaDoc.id;
    const matriculaData = matriculaDoc.data() as any;

    const cursoSnap = await this.firestore.collectionGroup('Cursos')
        .where('id', '==', courseId.trim()) 
        .limit(1)
        .get();

    if (cursoSnap.empty) {
        this.logger.error(`❌ Curso não encontrado via collectionGroup. ID buscado: "${courseId}"`);
        throw new NotFoundException('Curso não encontrado');
    }

    const cursoDoc = cursoSnap.docs[0];
    const cursoDocRef = cursoDoc.ref; // Referência correta do documento encontrado
    const cleanProvaId = provaId.trim();
    const provaRef = cursoDocRef.collection(this.provasSubCollection).doc(cleanProvaId);
    const provaDoc = await provaRef.get();

    if (!provaDoc.exists) {
        this.logger.error(`❌ Prova não encontrada! Caminho: ${provaRef.path}`);
        throw new NotAcceptableException('Prova não encontrada');
    }

    // 4. Carrega Questões
    const questoesSnap = await provaRef.collection(this.questaoProvasSubCollection).orderBy('enunciado').get();
    const questoes = questoesSnap.docs.map(doc => ({id: doc.id, ...doc.data()}));

    // 5. Validação básica de tamanho
    if (questoes.length !== data.respostas.length) {
        throw new NotAcceptableException(`Número de respostas inválido. Esperado: ${questoes.length}, Recebido: ${data.respostas.length}`);
    }

    // 6. Carrega Gabaritos e Calcula Nota
    const gabaritosSnap = await provaRef.collection('Gabaritos').get();
    const gabaritosMap = new Map();
    gabaritosSnap.docs.forEach(doc => gabaritosMap.set(doc.id, doc.data()));

    let notaObtida = 0;
    const detalhes: any[] = [];

    questoes.forEach((q: any, index) => {
        const respostaAluno = data.respostas[index];
        const gabarito = gabaritosMap.get(q.id);
        
        const pontuacaoMaxima = gabarito?.pontuacaoMaxima ?? 0;
        const pesoNaNota = gabarito?.pesoNaNota ?? 1;
        
        let correta: boolean | null = null;
        let notaQuestao = 0;

        // Lógica de correção automática
        if (gabarito && (q.tipo === 'multipla_escolha' || q.tipo === 'verdadeiro_falso')) {
            if (gabarito.respostaCorreta !== undefined) {
                correta = respostaAluno === gabarito.respostaCorreta;
                notaQuestao = correta ? pontuacaoMaxima * pesoNaNota : 0;
            }
        }

        notaObtida += notaQuestao;
        
        detalhes.push({
            questaoId: q.id,
            respostaAluno,
            respostaCorreta: gabarito?.respostaCorreta ?? null, 
            correta,
            pontuacaoMaxima,
            pesoNaNota,
            notaQuestao,
        });
    });
    const dadosProva = provaDoc.data();
    const pontuacaoMaximaProva = dadosProva?.pontuacaoMaxima ?? notaObtida; 

    const payload = {
        userUid,
        matriculaId,
        courseId, // 
        courseDocId: cursoDoc.id, 
        provaId: cleanProvaId,
        respostas: data.respostas,
        detalhes,
        notaObtida,
        pontuacaoMaxima: pontuacaoMaximaProva,
        respondidaEm: new Date(),
    };

    
    const docRef = await matriculaRef.collection('RespostasProvas').add(payload);

    const notaProvasAtual = matriculaData.notaProvas ?? 0;
    const novaNotaProvas = notaProvasAtual + notaObtida;
    
    const notaAtividades = matriculaData.notaAtividades ?? 0;
    
    // Cálculo da média final (Exemplo: 40% Atividades + 60% Provas)
    const notaFinalCurso = Math.round((notaAtividades * 0.4 + novaNotaProvas * 0.6) * 100) / 100;

    await matriculaRef.update({
        notaProvas: novaNotaProvas,
        notaFinalCurso,
    });

    this.logger.log(`✅ Prova respondida com sucesso! Nota: ${notaObtida}/${pontuacaoMaximaProva}`);

    // 9. Notificação Push
    try {
        const tokenSnap = await this.firestore.collection('UserNotificationTokens').doc(userUid).get();
        if (tokenSnap.exists && tokenSnap.data()?.token) {
            await this.notificaçãoService.sendToToken(tokenSnap.data()!.token, {
                title: 'Prova Entregue',
                body: `Sua nota na prova foi: ${notaObtida}`,
                data: { courseId, provaId: cleanProvaId },
            });
        }
    } catch (error) {
        this.logger.warn(`Falha ao enviar notificação: ${error.message}`);
    }

    return { 
        id: docRef.id, 
        mensagem: 'Prova enviada com sucesso.',
        nota: notaObtida,
        total: pontuacaoMaximaProva
    };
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
async getBoletimDoAluno(userUid: string) {
  // 1. Busca todas as matrículas do aluno
  const matriculasSnap = await this.firestore.collectionGroup('alunos')
    .where('userUid', '==', userUid)
    .where('deleted', '!=', true)
    .get();

  const boletim = await Promise.all(matriculasSnap.docs.map(async (doc) => {
    const mat = doc.data() as any;
    const courseId = mat.courseId || doc.ref.parent.parent?.id;

    let cursoInfo = { titulo: 'Curso Removido', capa: '' };
    if (courseId) {
      const cursoSnap = await this.firestore.collectionGroup('Cursos').where('id', '==', courseId).limit(1).get();
      if (!cursoSnap.empty) {
        const cData = cursoSnap.docs[0].data();
        cursoInfo = { 
          titulo: cData.titulo || cData.nome, 
          capa: cData.capa || cData.thumbnailUrl || '' 
        };
      }
    }
    const progresso = mat.progressoCurso || 0;
    const notaFinal = mat.notaFinalCurso || 0;
    let status = 'CURSANDO';
    
    if (progresso >= 100) {
      status = notaFinal >= 7 ? 'APROVADO' : 'REPROVADO'; // Exemplo de regra
    }

    return {
      matriculaId: doc.id,
      cursoId: courseId,
      titulo: cursoInfo.titulo,
      capa: cursoInfo.capa,
      progresso: `${progresso}%`,
      notaFinal: notaFinal.toFixed(1), // Ex: "8.5"
      status: status, // "CURSANDO", "APROVADO"
      conclusao: mat.dataConclusao?.toDate() || null
    };
  }));

  return { boletim };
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
            nome: data.nome, 
            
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
    return snapshot.docs.map((doc) => this.sanitizeCursoPublico(doc));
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
    const matriculasRef = this.firestore.collection('Matriculas').doc(data.courseId).collection('alunos');
    const matriculasSnap = await matriculasRef
    .where('userUid', '==', userUid)
    .limit(1)
    .get();
const matricula = matriculasSnap.docs[0];
     if(matriculasSnap.empty){
      this.logger.warn(`Matricula não encontrada em:matriculas/${data.courseId}/alunos para user${userUid}`);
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
    const collectionRef = this.getComentariosCollection(courseId, aulaId);

    
    const snapshot = await collectionRef
        .where('deleted', '!=', true)
        .orderBy('createdAt', 'desc') 
        .limit(limit)
        .get();

    const comentario = snapshot.docs.map(doc => this.sanitizeComentario(doc));
    return comentario;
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

 async cursosDoInstrutor(userUid: string) {
    this.logger.log(`🔍 Buscando cursos do instrutor: ${userUid}`);
    const snapshot = await this.firestore.collectionGroup(this.cursosCollection)
        .where('ownerUid', '==', userUid)
        .where('deleted', '!=', true)
        .get();

    if (snapshot.empty) {
        return [];
    }

    // Processa cada curso em paralelo para buscar a contagem de alunos
    const cursosComDados = await Promise.all(snapshot.docs.map(async (doc) => {
        const data = doc.data();
        let totalAlunosReal = 0;
        try {
            const countSnap = await this.firestore
                .collection(this.matriculasCollection)
                .doc(doc.id) // O ID do curso é o ID do doc de matrícula
                .collection('alunos')
                .count() // Recurso de agregação do Firestore (rápido e barato)
                .get();
            
            totalAlunosReal = countSnap.data().count;
        } catch (e) {
            this.logger.warn(`Erro ao contar alunos do curso ${doc.id}: ${e.message}`);
        }

        return {
            id: doc.id,
            internoId: data.id,
            titulo: data.titulo,
            descricao: data.descrição || data.descricao, // Fallback para acentuação
            materia: data.Materia,
            professor: data.professor,
            status: data.status || 'Rascunho',
            published: data.published,
            totalAulas: data.totalAulas || 0,
            
            // Aqui usamos a contagem real que acabamos de fazer
            totalAlunos: totalAlunosReal, 
            
            criadoEm: data.createdAt?.toDate() || null,
            arquivadoEm: data.arquivadoEm?.toDate() || null
        };
    }));

    return cursosComDados;
  }
}