import { IsEmail,IsString,MinLength,IsOptional,MaxLength } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class atuaUserDto{
    @ApiPropertyOptional({
        description: 'Novo nome de exibição',
        example:'Lula da Silva',
    })
    
    @IsString()
    @IsOptional()
    @MinLength(3)
    displayName?:string;


    @ApiPropertyOptional({
        description: 'Novo email(vai deslogar o usuario e exigir uma nova verificação)',
        example:'novo.email@gmail.com',
    })

    @IsEmail()
    @IsOptional()
    email?:string;

    @ApiPropertyOptional({
        description:'Nova senha(minimo 6 caracteres)',
        example:'1234567',
    })

    @IsString()
    @IsOptional()
    @MinLength(6)
    @MaxLength(128)
    password?:string;

}