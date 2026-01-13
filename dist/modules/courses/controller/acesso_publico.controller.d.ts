import { CoursesService } from '../courses.service';
export declare class CoursesPublicController {
    private readonly coursesService;
    private readonly logger;
    constructor(coursesService: CoursesService);
    getCursosDisponiveis(): Promise<any[]>;
    getmaterias(): Promise<{
        id: string;
        nome: any;
        createdAt: any;
    }[]>;
    getCursosPorMateria(materia: string): Promise<any[]>;
}
