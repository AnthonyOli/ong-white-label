import { PartialType } from '@nestjs/mapped-types';
import { CreateFosterHomeDto } from './create-foster-home.dto.js';

export class UpdateFosterHomeDto extends PartialType(CreateFosterHomeDto) {}
