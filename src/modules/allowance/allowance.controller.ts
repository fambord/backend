import {
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AllowanceService } from 'src/modules/allowance/allowance.service';
import { AllowanceLedgerDto } from 'src/modules/allowance/dto/allowance-ledger.dto';

@ApiTags('Allowance')
@Controller('allowance')
export class AllowanceController {
  constructor(private readonly allowanceService: AllowanceService) {}

  @UseInterceptors(ClassSerializerInterceptor)
  @Get('ledger')
  @ApiOperation({ summary: 'Get allowance ledger entries, newest first' })
  @ApiQuery({ name: 'userId', required: false })
  @ApiResponse({
    status: 200,
    description: 'Returns allowance ledger entries',
    type: AllowanceLedgerDto,
    isArray: true,
  })
  async getLedger(@Query('userId') userId?: string) {
    const entries = await this.allowanceService.getLedger(userId);
    return {
      count: entries.length,
      data: entries.map((entry) => new AllowanceLedgerDto(entry)),
    };
  }

  @Post('cashout')
  @ApiOperation({
    summary: 'Convert current kid points into whole-dollar allowance',
  })
  @ApiResponse({ status: 200, description: 'Allowance cashout executed' })
  async cashout() {
    const results = await this.allowanceService.cashoutAllKids();
    return {
      count: results.length,
      data: results,
    };
  }

  @Post('cashout/:userId')
  @ApiOperation({
    summary:
      'Convert current points for a single kid into whole-dollar allowance',
  })
  @ApiResponse({
    status: 200,
    description: 'Allowance cashout executed for the specified user',
  })
  async cashoutKid(@Param('userId') userId: string) {
    const result = await this.allowanceService.cashoutKid(userId);
    return {
      data: result,
    };
  }
}
