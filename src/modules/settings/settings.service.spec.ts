import { AppSettings } from 'src/modules/settings/entities/app-settings.entity';
import { Repository } from 'typeorm';
import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;
  let repository: {
    find: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    merge: ReturnType<typeof vi.fn>;
  };

  const existing = { id: 'settings-id', pointsPerDollar: 50 } as AppSettings;

  beforeEach(() => {
    repository = {
      find: vi.fn(),
      create: vi.fn(() => ({ pointsPerDollar: 100 })),
      save: vi.fn((entity) => Promise.resolve(entity)),
      merge: vi.fn((entity, dto) => Object.assign(entity, dto)),
    };
    service = new SettingsService(
      repository as unknown as Repository<AppSettings>,
    );
  });

  describe('getSettings', () => {
    it('returns the existing settings row', async () => {
      repository.find.mockResolvedValue([existing]);

      await expect(service.getSettings()).resolves.toBe(existing);
      expect(repository.save).not.toHaveBeenCalled();
    });

    it('creates the default row when none exists', async () => {
      repository.find.mockResolvedValue([]);

      const result = await service.getSettings();

      expect(repository.create).toHaveBeenCalled();
      expect(repository.save).toHaveBeenCalledWith({ pointsPerDollar: 100 });
      expect(result.pointsPerDollar).toBe(100);
    });
  });

  describe('update', () => {
    it('merges and saves the changes', async () => {
      repository.find.mockResolvedValue([{ ...existing }]);

      const result = await service.update({ pointsPerDollar: 25 });

      expect(repository.save).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'settings-id', pointsPerDollar: 25 }),
      );
      expect(result.pointsPerDollar).toBe(25);
    });
  });

  describe('getPointsPerDollar', () => {
    it('returns the stored rate', async () => {
      repository.find.mockResolvedValue([existing]);

      await expect(service.getPointsPerDollar()).resolves.toBe(50);
    });
  });
});
