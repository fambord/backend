import { AllowanceLedger } from 'src/modules/allowance/entities/allowance-ledger.entity';
import { SettingsService } from 'src/modules/settings/settings.service';
import { UserProfile } from 'src/modules/users/entities/user-profile.entity';
import { UserGroup } from 'src/modules/users/entities/user.entity';
import { EntityManager, Repository } from 'typeorm';
import { AllowanceService } from './allowance.service';

describe('AllowanceService', () => {
  const userId = 'kid-id';
  let service: AllowanceService;
  let profile: Partial<UserProfile>;
  let manager: {
    findOne: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    getRepository: ReturnType<typeof vi.fn>;
  };
  let ledgerRepo: {
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
  };
  let settingsService: { getPointsPerDollar: ReturnType<typeof vi.fn> };
  let allowanceLedgerRepository: { find: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    profile = { userId, pointTotal: 250, piggyBankCents: 0 };
    ledgerRepo = {
      create: vi.fn((data) => data),
      save: vi.fn((data) => Promise.resolve(data)),
    };
    manager = {
      findOne: vi.fn(() => Promise.resolve(profile)),
      save: vi.fn((entity) => Promise.resolve(entity)),
      getRepository: vi.fn(() => ledgerRepo),
    };
    const entityManager = {
      transaction: vi.fn((work) => work(manager)),
    };
    const userProfileRepository = {
      findOne: vi.fn(() =>
        Promise.resolve({ ...profile, user: { group: UserGroup.KID } }),
      ),
    };
    settingsService = { getPointsPerDollar: vi.fn(() => Promise.resolve(100)) };
    allowanceLedgerRepository = { find: vi.fn(() => Promise.resolve([])) };

    service = new AllowanceService(
      userProfileRepository as unknown as Repository<UserProfile>,
      allowanceLedgerRepository as unknown as Repository<AllowanceLedger>,
      entityManager as unknown as EntityManager,
      settingsService as unknown as SettingsService,
    );
  });

  describe('getLedger', () => {
    it('returns all entries newest first when no user is given', async () => {
      await service.getLedger();

      expect(allowanceLedgerRepository.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: undefined,
          order: { createdAt: 'DESC' },
        }),
      );
    });

    it('filters entries by user', async () => {
      await service.getLedger(userId);

      expect(allowanceLedgerRepository.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { user: { id: userId } },
          order: { createdAt: 'DESC' },
        }),
      );
    });
  });

  describe('cashoutKid', () => {
    it('converts points using the rate from settings', async () => {
      const result = await service.cashoutKid(userId);

      expect(settingsService.getPointsPerDollar).toHaveBeenCalled();
      expect(result).toEqual({
        userId,
        pointsBefore: 250,
        pointsConverted: 200,
        pointsAfter: 50,
        amountCents: 200,
        ratePointsPerDollar: 100,
      });
      expect(profile.piggyBankCents).toBe(200);
      expect(profile.pointTotal).toBe(50);
      expect(ledgerRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({ ratePointsPerDollar: 100, amountCents: 200 }),
      );
    });

    it('returns null when points are below the rate', async () => {
      settingsService.getPointsPerDollar.mockResolvedValue(500);

      await expect(service.cashoutKid(userId)).resolves.toBeNull();
      expect(manager.save).not.toHaveBeenCalled();
    });
  });
});
