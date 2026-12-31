import { PartialType } from '@nestjs/swagger';
import { AppSettingsDto } from './app-settings.dto';

export class UpdateAppSettingsDto extends PartialType(AppSettingsDto) {}
