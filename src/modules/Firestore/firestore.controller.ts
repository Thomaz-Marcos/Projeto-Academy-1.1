import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Body,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import { FirebaseService } from './firestore.service';
import { InventarioDto } from './schemas';

@Controller('Firestore')
export class FirestoreController {
  constructor(private readonly firebaseService: FirebaseService) {}

  @Post('Add/:collection')
  addDocument(
    @Param('collection') collection: string,
    @Body() data: InventarioDto,
  ) {
    return this.firebaseService.addDocument(collection, data);
  }
  @Get('get/:collection/:id')
  getDocument(
    @Param('collection') collection: string,
    @Param('id') id: string,
  ) {
    return this.firebaseService.getDocument(collection, id);
  }
  @Put('update/:collection/:id')
  updateDocument(
    @Param('collection') collection: string,
    @Param('id') id: string,
    @Body() data: Partial<InventarioDto>,
  ) {
    return this.firebaseService.updateDocument(collection, id, data);
  }

  @Delete('delete/:collection/:id')
  deleteDocument(
    @Param('collection') collection: string,
    @Param('id') id: string,
  ) {
    return this.firebaseService.deleteDocument(collection, id);
  }

  @Get('list/:collection')
  getAllDocuments(
    @Param('collection') collection: string,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('startAfter') startAfter?: string,
  ) {
    return this.firebaseService.getAllDocuments(collection, limit, startAfter);
  }

@Get('ping')
async pingFirestore() {
  // lê no máximo 1 documento da coleção "test"
  const snapshot = await this.firebaseService.getAllDocuments('test', 1);

  return {
    ok: true,
    count: snapshot.length,
  };
}

}


