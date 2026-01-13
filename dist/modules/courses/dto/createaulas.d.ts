export type conteudoTipo = 'PDF' | 'Video_Gravado' | 'LIVE';
export declare class createAulasDto {
    titulo: string;
    slung?: string;
    descrição: string;
    ordem: number;
    tipo: conteudoTipo;
    pdfUrl?: string;
    videoUrl?: string;
    liveUrl?: string;
    liveStartsAt?: Date;
    liveEndAt?: Date;
}
