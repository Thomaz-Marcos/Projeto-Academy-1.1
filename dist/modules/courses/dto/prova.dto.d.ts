export declare class CreateProvaDto {
    titulo: string;
    descrição: string;
    dataInicio: string;
    dataFim: string;
    tempoMinutos: number;
    pontuaçãoMaxima: number;
    ordem: number;
    pesoNaNota?: number;
}
export type TipoQuestaoProva = 'multipla_escolha' | 'verdadeiro_falso' | 'Dissertativa';
export declare class CreateQuestaoProvaDto {
    enunciado: string;
    tipo: TipoQuestaoProva;
    opcoes?: string[];
    respostaCorreta?: string;
    pontuaçãoMaxima: number;
    pesoNaNota?: number;
}
export declare class UpdateProvaDto {
    titulo?: string;
    duracaoMinutos?: number;
    pontuacaoMaxima?: number;
}
