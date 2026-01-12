import { IsString,IsNotEmpty,IsOptional,IsEnum,IsNumber,Min,Max } from "class-validator";
import { ApiProperty,ApiPropertyOptional } from "@nestjs/swagger";

export class CreateComentarioDto{
    @ApiProperty({
        description: 'Tipo de alvo do comentario(curso ou aula)',
        enum:['curso', 'aula'],
        example:'aula'
    })
        @IsEnum(['curso','aula'], {message:'O tipo de ser "curso" ou "aula"'})
        @IsNotEmpty()
        targetTyper :'curso' | 'aula';

        @ApiProperty({
            description:'ID do curso ou da aula sendo comentada',
            example : 'aula_id_123'
        })
         @IsString()
         @IsNotEmpty()
         targetId :string;

         @ApiProperty({
            description:'iD do curso ao qual o comentario pertence(Obrigatório mesmo se for aula)',
            example: 'curso_id_abc'
         })
         @IsString()
         @IsNotEmpty()
         courseId:string;

         @ApiProperty({
            description:'Conteúdo do comentário',
            example:'Ótima explicação,mas fiquei com dúvida no minuto 5'
         })
         @IsString()
         @IsNotEmpty({message:'O comentário não pode estar vazio'})
         comentario: string;

         @ApiPropertyOptional({
         description: 'Avaliação de 1 a 5 estrelas',
         minimum:1,
         maximum:5,
         example:5
         })
         
         @IsOptional()
         @IsNumber()
         @Min(1)
         @Max(5)
         avaliação:number;

}
export class UpdateComentarioDto{
    @ApiPropertyOptional({
        description:'Novo texto do comentário',
        example:'Texto atualizado...'
    })
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    comentario:string;




    @ApiPropertyOptional({
        description:'Nova avaliação de 1 a 5 ',
        minimum:1,
        maximum:5
    })

    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(5)
    avaliação?:number;
}