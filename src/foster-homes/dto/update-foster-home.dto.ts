import { PartialType } from '@nestjs/swagger';
import { CreateFosterHomeDto } from './create-foster-home.dto.js';

export class UpdateFosterHomeDto extends PartialType(CreateFosterHomeDto) {}
