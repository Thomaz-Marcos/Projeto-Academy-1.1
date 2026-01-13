export type AtividadeTipo = 'Quiz' | 'ExercicioTexto' | 'Upload';
export declare class CreateAtividadeDto {
    titulo: string;
    slung?: string;
    descrição: string;
    tipo: AtividadeTipo;
    pontuacaoMaxima: number;
    ordem: number;
    datalimite?: string;
    enunciado?: string;
    opcoes?: string[];
    respostaCorreta?: string;
    pesoNaNota?: number;
}
export declare class UpdateAtividadeDto {
    titulo?: string;
    descrição?: string;
    tipo?: AtividadeTipo;
    pontuacaoMaxima?: number;
    ordem?: number;
    datalimite?: string;
    enunciado?: string;
    opcoes?: string[];
    respostaCorreta?: string;
    pesoNaNota?: number;
}
