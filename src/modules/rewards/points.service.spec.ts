import { BadRequestException } from '@nestjs/common';
import { UserProfile } from 'src/modules/users/entities/user-profile.entity';
import { User, UserGroup } from 'src/modules/users/entities/user.entity';
import { EntityManager } from 'typeorm';
import { PointsService } from './points.service';

describe('PointsService', () => {
  const kid = { id: 'kid-id', group: UserGroup.KID } as User;
  let service: PointsService;
  let profile: Partial<UserProfile>;
  let manager: {
    findOne: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    service = new PointsService();
    profile = { userId: kid.id, pointTotal: 10 };
    manager = {
      findOne: vi.fn(() => Promise.resolve(profile)),
      save: vi.fn((entity) => Promise.resolve(entity)),
    };
  });

  it('locks the profile row and adds the awarded points', async () => {
    await service.awardPoints(manager as unknown as EntityManager, kid, 5);

    expect(manager.findOne).toHaveBeenCalledWith(UserProfile, {
      where: { userId: kid.id },
      lock: { mode: 'pessimistic_write' },
    });
    expect(profile.pointTotal).toBe(15);
    expect(manager.save).toHaveBeenCalledWith(profile);
  });

  it('rejects non-kid users', async () => {
    const parent = { id: 'parent-id', group: UserGroup.PARENT } as User;

    await expect(
      service.awardPoints(manager as unknown as EntityManager, parent, 5),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(manager.findOne).not.toHaveBeenCalled();
  });
});
