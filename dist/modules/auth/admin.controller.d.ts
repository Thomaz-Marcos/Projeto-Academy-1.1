import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service';
import { CoursesService } from './../courses/courses.service';
export declare class AdminController {
    private readonly firebaseAdmin;
    private readonly coursesService;
    constructor(firebaseAdmin: FirebaseAdminService, coursesService: CoursesService);
    bootstrapAdmin(uid: string): Promise<{
        success: boolean;
        uid: string;
        role: string;
    }>;
    setInstructor(body: {
        uid: string;
    }): Promise<{
        success: boolean;
        uid: string;
        role: string;
    }>;
    setUser(body: {
        uid: string;
    }): Promise<{
        success: boolean;
        uid: string;
        role: string;
    }>;
    deleteUser(uid: string): Promise<{
        success: boolean;
        uid: string;
    }>;
    setAdmin(body: {
        uid: string;
    }): Promise<{
        success: boolean;
        uid: string;
        role: string;
    }>;
    mudarInstrutor(courseId: string, novoInstrutorUid: string): Promise<{
        success: boolean;
        curso: {
            ownerUid: string;
            updatedAt: Date;
            id: string;
        };
    }>;
}
