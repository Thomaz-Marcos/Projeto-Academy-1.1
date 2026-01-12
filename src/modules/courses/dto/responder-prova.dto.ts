import { IsArray, IsString, IsNotEmpty } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class ResponderProvaDto {
  @ApiProperty({
    description: 'Lista ordenada com as respostas do aluno. A ordem deve corresponder exatamente à ordem das questões na prova.',
    example: ['Alternativa A', 'Verdadeiro', 'O encapsulamento protege os dados...'],
    type: [String],
  })
  @IsArray()
  @IsNotEmpty({ message: 'O array de respostas não pode estar vazio.' })
  @IsString({ each: true, message: 'Cada resposta deve ser um texto (string).' })
  respostas: string[];
}
