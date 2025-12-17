export declare class NotificaçãoService {
    private readonly logger;
    sendToToken(token: string, payload: {
        title: string;
        body: string;
        data?: Record<string, string>;
    }): Promise<string>;
}
