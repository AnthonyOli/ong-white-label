import {
  Controller,
  Get,
  Header,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AppService } from './app.service.js';
import {
  getOpenApiDocument,
  isSwaggerEnabled,
  SWAGGER_DOWNLOAD_PATH,
  SWAGGER_JSON_FILENAME,
} from './swagger.js';

@ApiTags('app')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @ApiOperation({ summary: 'Saúde da aplicação' })
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @ApiOperation({
    summary: 'Baixar o documento OpenAPI para importar no Postman ou Insomnia',
  })
  @ApiNotFoundResponse({
    description: 'Documentação desabilitada neste ambiente',
  })
  @Header('Content-Type', 'application/json')
  @Header(
    'Content-Disposition',
    `attachment; filename="${SWAGGER_JSON_FILENAME}"`,
  )
  @Get(SWAGGER_DOWNLOAD_PATH)
  downloadOpenApi() {
    const document = isSwaggerEnabled() ? getOpenApiDocument() : null;
    if (!document) {
      throw new NotFoundException(
        'Documentação não disponível neste ambiente',
      );
    }
    return document;
  }
}
