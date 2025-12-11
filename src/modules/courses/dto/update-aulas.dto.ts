import { PartialType } from "@nestjs/mapped-types";
import { createAulasDto } from "./createaulas";


export class updateAulaDto extends PartialType(createAulasDto){}