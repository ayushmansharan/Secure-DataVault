import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  StreamableFile,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { VaultService } from './vault.service';
import { CreateVaultItemDto, UpdateVaultItemDto, VaultQueryDto } from './dto/vault.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../decorators/user.decorator';
import { UserPayload } from '../types/auth.types';

@ApiTags('vault')
@ApiBearerAuth()
@Controller('vault')
@UseGuards(JwtAuthGuard)
export class VaultController {
  constructor(private readonly vaultService: VaultService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ short: { limit: 5, ttl: 1000 } })
  @ApiOperation({ summary: 'Store encrypted data item' })
  @ApiResponse({ status: 201, description: 'Data item created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createVaultItem(
    @User() user: UserPayload,
    @Body() createVaultItemDto: CreateVaultItemDto,
  ) {
    return await this.vaultService.createVaultItem(user.sub, createVaultItemDto);
  }

  @Get()
  @ApiOperation({ summary: 'List user vault items' })
  @ApiQuery({ name: 'category', required: false, description: 'Filter by data category' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of items to return' })
  @ApiQuery({ name: 'offset', required: false, description: 'Number of items to skip' })
  @ApiResponse({ status: 200, description: 'Vault items retrieved successfully' })
  async getVaultItems(
    @User() user: UserPayload,
    @Query() query: VaultQueryDto,
  ) {
    return await this.vaultService.getVaultItems(user.sub, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get specific vault item' })
  @ApiParam({ name: 'id', description: 'Vault item ID' })
  @ApiResponse({ status: 200, description: 'Vault item retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Vault item not found' })
  async getVaultItem(
    @User() user: UserPayload,
    @Param('id') id: string,
  ) {
    return await this.vaultService.getVaultItem(user.sub, id);
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Download vault item data' })
  @ApiParam({ name: 'id', description: 'Vault item ID' })
  @ApiResponse({ status: 200, description: 'File download initiated' })
  @ApiResponse({ status: 404, description: 'Vault item not found' })
  async downloadVaultItem(
    @User() user: UserPayload,
    @Param('id') id: string,
  ): Promise<StreamableFile> {
    return await this.vaultService.downloadVaultItem(user.sub, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update vault item metadata' })
  @ApiParam({ name: 'id', description: 'Vault item ID' })
  @ApiResponse({ status: 200, description: 'Vault item updated successfully' })
  @ApiResponse({ status: 404, description: 'Vault item not found' })
  async updateVaultItem(
    @User() user: UserPayload,
    @Param('id') id: string,
    @Body() updateVaultItemDto: UpdateVaultItemDto,
  ) {
    return await this.vaultService.updateVaultItem(user.sub, id, updateVaultItemDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete vault item (GDPR erasure)' })
  @ApiParam({ name: 'id', description: 'Vault item ID' })
  @ApiResponse({ status: 204, description: 'Vault item deleted successfully' })
  @ApiResponse({ status: 404, description: 'Vault item not found' })
  async deleteVaultItem(
    @User() user: UserPayload,
    @Param('id') id: string,
  ) {
    return await this.vaultService.deleteVaultItem(user.sub, id);
  }

  @Post('export')
  @Throttle({ medium: { limit: 1, ttl: 10000 } })
  @ApiOperation({ summary: 'Export all user data (GDPR portability)' })
  @ApiResponse({ status: 200, description: 'Data export initiated' })
  async exportUserData(@User() user: UserPayload) {
    return await this.vaultService.exportUserData(user.sub);
  }
}