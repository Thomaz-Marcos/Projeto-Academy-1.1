import { Injectable, Logger } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";
import { FirebaseAdminService } from "../firebase-admin/firebase-admin.service";

@Injectable()
export class JogoService {
    private readonly logger = new Logger(JogoService.name);

    constructor(private readonly firebase: FirebaseAdminService) {}
   
    // Escutar quando e concluido a aula 
    
    @OnEvent('aula.concluida')
    async handleAulaConcluida(payload: {userUid: string; courseId:string}){
        const {userUid,courseId} = payload;
        this.logger.log(`Processo XP para usuario ${userUid} no curso ${courseId}` );


        const firestore = this.firebase.getFirebase();
        const userRef = firestore.collection('users').doc(userUid)
        const gamificationRef = userRef.collection('gamification').doc('perfil');

        try{
            await firestore.runTransaction(async (t) => {
                const doc = await t.get(gamificationRef);
                const data = doc.data() || {xpTotal: 0, nivel: 1, aulasConcluidasTotal: 0, conquistas: []};

        // 1. Lógica de XP (50 XP por aula)
        let novoXp = (data.xpTotal || 0) + 50;
        let totalAulas = (data.aulasConcluidasTotal || 0) + 1;
        
        // Lógica de Nível (Ex: Nível sobe a cada 1000 XP)
        let novoNivel = Math.floor(novoXp / 1000) + 1;

        // 2. Lógica de Conquistas (Badges)
        let conquistas = data.conquistas || [];
        let novasConquistas:string[] = [];

        // Badge: Primeira Aula
        if (totalAulas === 1 && !conquistas.includes('primeiros_passos')) {
          novasConquistas.push('primeiros_passos');
        }

        // Badge: Estudioso (10 aulas)
        if (totalAulas === 10 && !conquistas.includes('estudioso')) {
          novasConquistas.push('estudioso');
        }

        t.set(gamificationRef,{
            xpTotal: novoXp,
            nivel : novoNivel,
            aulasConcluidasTotal: totalAulas,
            conquistas : [...conquistas,...novasConquistas],
            updatesAt: new Date()
        }, {merge:true});

        if(novasConquistas.length > 0){
            this.logger.log(`Usuário desbloqueou: ${novasConquistas.join(',')}`);
        }
            });
        }catch (error){
            this.logger.log('Erro ao processo gamificação',error)
        }
    }
}
