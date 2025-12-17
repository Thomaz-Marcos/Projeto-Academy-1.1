import { Injectable, Logger } from "@nestjs/common";
import * as admin from 'firebase-admin';


@Injectable() 
export class NotificaçãoService {
    private readonly logger = new Logger(NotificaçãoService.name);

    async sendToToken (
        token: string,
        payload: {
            title: string;
            body: string;
            data?: Record<string,string>;
        },
    )  {
        const mensagem: admin.messaging.Message =  {
            token,
            notification: {
                title: payload.title,
                body: payload.body,

            },
            data: payload.data ?? {},
        };

        try{
            const response = await admin.messaging().send(mensagem);
            this.logger.debug(`Norificação enviada: ${response}`);
            return response;
        } catch(error){
        this.logger.error('Erro ao enviar notificação',error as any);
        throw error;
        };
        
    }


}