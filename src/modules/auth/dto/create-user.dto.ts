import { IsEmail,IsString,MinLength } from "class-validator";

export class createUserDto{
    @IsEmail()
    email: string;

    @IsString()
    @MinLength(6)
    password: string;


    @IsString()
    displayName: string;
}
