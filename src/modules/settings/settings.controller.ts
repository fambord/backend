import { Body, Controller, Get, Patch, ValidationPipe } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UpdateAppSettingsDto } from 'src/modules/settings/dto/update-app-settings.dto';
import { AppSettings } from 'src/modules/settings/entities/app-settings.entity';
import { SettingsService } from './settings.service';

@ApiTags('Settings')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get the application settings' })
  @ApiResponse({ status: 200, description: 'The application settings' })
  getSettings(): Promise<AppSettings> {
    return this.settingsService.getSettings();
  }

  @Patch()
  @ApiOperation({ summary: 'Update the application settings' })
  @ApiBody({
    type: UpdateAppSettingsDto,
    examples: {
      pointsPerDollar: { value: { pointsPerDollar: 100 } },
    },
  })
  @ApiResponse({ status: 200, description: 'The updated settings' })
  @ApiResponse({ status: 400, description: 'Invalid settings values' })
  updateSettings(
    @Body(new ValidationPipe({ whitelist: true }))
    updateDto: UpdateAppSettingsDto,
  ): Promise<AppSettings> {
    return this.settingsService.update(updateDto);
  }
}
