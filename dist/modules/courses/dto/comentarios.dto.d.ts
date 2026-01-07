export declare class CreateComentarioDto {
    targetTyper: 'curso' | 'aula';
    targetId: string;
    courseId: string;
    comentario: string;
    avaliação: number;
}
export declare class UpdateComentarioDto {
    comentario: string;
    avaliação?: number;
}
