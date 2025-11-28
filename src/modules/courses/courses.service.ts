import { Injectable, Logger, NotAcceptableException } from '@nestjs/common';
import { FirebaseAdminService } from 'src/modules/firebase-admin/firebase-admin.service';
import { createCoursesDto } from './dto/create-courses.dto';
import { UpdateCoursesDto } from './dto/update-courses.dto';

@Injectable()
export class CoursesService {
  private readonly logger = new Logger(CoursesService.name);
  private readonly CollectionName = 'courses';

  constructor(private readonly firebaseAdminService: FirebaseAdminService) {}

  private get firestore() {
    return this.firebaseAdminService.getFirebase(); // Metodo que expoe admin.Firestore()
  }

  async createCourses(owerUid: string, data: createCoursesDto) {
    const payload = {
      ...data,
      owerUid,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const docRef = await this.firestore
      .collection(this.CollectionName)
      .add(payload);
    this.logger.log(`Curso Criado: ${docRef.id} por ${owerUid}`);
    return { id: docRef.id, ...payload };
  }

  async getCoursesByuser(owerUid: string) {
    const snapshot = await this.firestore
      .collection(this.CollectionName)
      .where('ownerUid', '==', owerUid)
      .get();

    const courses = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return courses;
  }

  async getCoursesById(id: string) {
    const docRef = this.firestore.collection(this.CollectionName).doc(id);
    const snap = await docRef.get();

    if (!snap.exists) {
      throw new NotAcceptableException('Curso não encontrado');
    }

    return { id: snap.id, ...snap.data() };
  }

  async updateCourses(id: string, owerUid: string, data: UpdateCoursesDto) {
    const docRef = this.firestore.collection(this.CollectionName).doc(id);
    const snap = await docRef.get();

    if (!snap.exists || snap.data()?.ownerUid !== owerUid) {
      throw new NotAcceptableException(
        'Curso não encontrado para este usuário',
      );
    }
    const payload = {
      ...data,
      updatedAt: new Date(),
    };

    await docRef.update(payload);
    return { id, ...snap.data(), ...payload };
  }

  async deleteCourses(id: string, owerUid: string) {
    const docRef = this.firestore.collection(this.CollectionName).doc(id);
    const snap = await docRef.get();

    if (!snap.exists || snap.data()?.ownerUid !== owerUid) {
      throw new NotAcceptableException(
        'Curso não encontrado para este usuário',
      );
    }
    await docRef.delete();
    return { success: true };
  }
}
