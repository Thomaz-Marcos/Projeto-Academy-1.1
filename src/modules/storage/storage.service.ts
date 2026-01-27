import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { Bucket, File } from '@google-cloud/storage';
import { FirebaseAdminService } from '../firebase-admin/firebase-admin.service'; 

export interface UploadFileInput {
  filename: string;
  buffer: Buffer;
  mimeType: string;
}
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);

  constructor(private readonly firebaseAdminService: FirebaseAdminService) {}

 
  private get bucket(): Bucket {
   
    return this.firebaseAdminService.getStorage().bucket();
  
  }

  /** Upload de arquivo para o Storage */
  async uploadFile(file: UploadFileInput) {
    const { filename, buffer, mimeType } = file;
    const filePath = `uploads/${Date.now()}-${filename}`;
    
    // Usa o getter this.bucket
    const fileRef: File = this.bucket.file(filePath);

    try {
      await fileRef.save(buffer, {
        contentType: mimeType,
        resumable: false,
      });

      const [url] = await fileRef.getSignedUrl({
        action: 'read',
        expires: Date.now() + 1000 * 60 * 60, // 1 hora
      });

      return {
        path: filePath,
        url,
        mimeType,
      };
    } catch (error) {
      this.logger.error('Erro ao enviar arquivo:', error);
      throw new InternalServerErrorException(
        'Erro ao enviar arquivo para o Storage',
      );
    }
  }

  /** Download de arquivo do Storage */
  async downloadFile(filePath: string): Promise<Buffer> {
    try {
      const file: File = this.bucket.file(filePath);
      const [contents] = await file.download();
      this.logger.log(`Arquivo baixado: ${filePath}`);
      return contents;
    } catch (error) {
      this.logger.error('Erro ao baixar arquivo:', error);
      throw new InternalServerErrorException(
        'Erro ao baixar arquivo do Storage',
      );
    }
  }

  /** Deletar arquivo do Storage */
  async deleteFile(filePath: string): Promise<void> {
    try {
      const file: File = this.bucket.file(filePath);
      await file.delete();
      this.logger.log(`Arquivo removido: ${filePath}`);
    } catch (error) {
      this.logger.error('Erro ao deletar arquivo:', error);
      throw new InternalServerErrorException(
        'Erro ao deletar arquivo do Storage',
      );
    }
  }

  /** Gera URL temporária assinada */
  async getSignedUrl(filePath: string, expiresInMinutes = 60): Promise<string> {
    try {
      const file: File = this.bucket.file(filePath);
      const [url] = await file.getSignedUrl({
        action: 'read',
        expires: Date.now() + expiresInMinutes * 60 * 1000,
      });
      return url;
    } catch (error) {
      this.logger.error('Erro ao gerar URL assinada:', error);
      throw new InternalServerErrorException('Erro ao gerar URL assinada');
    }
  }
}
