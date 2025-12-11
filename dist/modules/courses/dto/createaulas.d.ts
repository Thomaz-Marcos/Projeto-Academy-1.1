export type AulasType = 'PDF' | 'Video_Gravado' | 'LIVE';
export declare class createAulasDto {
    titulo: string;
    descrição: string;
    ordem: number;
    tipo: AulasType;
    pdfUrl?: string;
    videoUrl?: string;
    liveUrl?: string;
    liveStarsAt?: Date;
    liveEndAt?: Date;
}
