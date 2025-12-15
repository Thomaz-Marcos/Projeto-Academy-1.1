import { IsArray, IsString } from "class-validator";


export class ResponderProvaDto{
    @IsArray()
    @IsString({each:true})
    respostas:string[];
}