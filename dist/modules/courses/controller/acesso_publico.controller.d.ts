import { CoursesService } from '../courses.service';
export declare class CoursesPublicController {
    private readonly coursesService;
    private readonly logger;
    constructor(coursesService: CoursesService);
    getCursosDisponiveis(): Promise<any[]>;
    getmaterias(): Promise<{
        id: string;
    }[]>;
    getCursosPorMateria(materia: string): Promise<{
        id: string;
    }[]>;
}
