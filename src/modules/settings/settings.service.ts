import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdateAppSettingsDto } from 'src/modules/settings/dto/update-app-settings.dto';
import { AppSettings } from 'src/modules/settings/entities/app-settings.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(AppSettings)
    private appSettingsRepository: Repository<AppSettings>,
  ) {}

  async getSettings(): Promise<AppSettings> {
    const [settings] = await this.appSettingsRepository.find({
      order: { createdAt: 'ASC' },
      take: 1,
    });
    if (settings) {
      return settings;
    }
    return this.appSettingsRepository.save(this.appSettingsRepository.create());
  }

  async update(updateDto: UpdateAppSettingsDto): Promise<AppSettings> {
    const settings = await this.getSettings();
    return this.appSettingsRepository.save(
      this.appSettingsRepository.merge(settings, updateDto),
    );
  }

  async getPointsPerDollar(): Promise<number> {
    const settings = await this.getSettings();
    return settings.pointsPerDollar;
  }
}
