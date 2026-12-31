import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';

export class AppSettingsDto {
  @IsInt()
  @Min(1)
  @Max(100000)
  @ApiProperty({ example: 100, minimum: 1, maximum: 100000 })
  pointsPerDollar: number;
}
