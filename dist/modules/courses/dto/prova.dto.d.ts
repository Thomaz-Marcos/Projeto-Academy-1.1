export type TipoQuestaoProva = 'multipla_escolha' | 'verdadeiro_falso' | 'Dissertativa';
export declare class CreateProvaDto {
    titulo: string;
    slung: string;
    descricao: string;
    dataInicio: string;
    dataFim: string;
    tempoMinutos: number;
    pontuacaoMaxima: number;
    ordem: number;
    pesoNaNota?: number;
    requisitoAulaId?: string;
}
export declare class CreateQuestaoProvaDto {
    enunciado: string;
    tipo: TipoQuestaoProva;
    opcoes?: string[];
    respostaCorreta?: string;
    pontuacaoMaxima: number;
    pesoNaNota?: number;
}
export declare class UpdateProvaDto {
    titulo?: string;
    descricao?: string;
    dataInicio?: string;
    dataFim?: string;
    tempoMinutos?: number;
    pontuacaoMaxima?: number;
    requisitoAulaId?: string;
}
