import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Transform } from 'class-transformer';
import { AllowanceLedger } from 'src/modules/allowance/entities/allowance-ledger.entity';

function transformFromLedger<T>(propertyFn: (entity: AllowanceLedger) => T) {
  return ({ obj }: { obj: AllowanceLedger }) => propertyFn(obj);
}

@Exclude()
export class AllowanceLedgerDto {
  @Expose()
  @ApiProperty()
  id: string;

  @Expose()
  @ApiProperty()
  createdAt: Date;

  @Expose()
  @ApiProperty()
  @Transform(transformFromLedger((ledger) => ledger.user?.id))
  userId: string;

  @Expose()
  @ApiProperty()
  @Transform(transformFromLedger((ledger) => ledger.user?.profile?.firstName))
  userFirstName: string;

  @Expose()
  @ApiProperty()
  @Transform(transformFromLedger((ledger) => ledger.user?.profile?.avatarUrl))
  userAvatarUrl: string;

  @Expose()
  @ApiProperty()
  pointsBefore: number;

  @Expose()
  @ApiProperty()
  pointsConverted: number;

  @Expose()
  @ApiProperty()
  pointsAfter: number;

  @Expose()
  @ApiProperty()
  ratePointsPerDollar: number;

  @Expose()
  @ApiProperty()
  amountCents: number;

  constructor(partial: Partial<AllowanceLedger>) {
    Object.assign(this, partial);
  }
}
