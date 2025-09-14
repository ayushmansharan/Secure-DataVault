import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { EncryptionService } from '../encryption/encryption.service';
import { AuditService } from '../audit/audit.service';
import { S3Service } from '../storage/s3.service';
import { CreateVaultItemDto, UpdateVaultItemDto, VaultQueryDto } from './dto/vault.dto';
import { v4 as uuidv4 } from 'uuid';
import { StreamableFile } from '@nestjs/common';

@Injectable()
export class VaultService {
  private readonly logger = new Logger(VaultService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly encryptionService: EncryptionService,
    private readonly auditService: AuditService,
    private readonly s3Service: S3Service,
    private readonly configService: ConfigService,
  ) {}

  async createVaultItem(userId: string, createVaultItemDto: CreateVaultItemDto) {
    try {
      const { data, metadata, category, classification } = createVaultItemDto;
      
      // Generate unique item ID
      const itemId = uuidv4();
      
      // Encrypt the data using user-specific key
      const encryptedData = await this.encryptionService.encryptData(data, userId);
      
      // Store encrypted data in S3
      const s3Key = `vault/${userId}/${itemId}`;
      const uploadResult = await this.s3Service.uploadData(s3Key, encryptedData.data);
      
      // Create database record
      const vaultItem = await this.prisma.vaultItem.create({
        data: {
          id: itemId,
          userId,
          category,
          classification,
          metadata: metadata || {},
          s3Key,
          s3Bucket: uploadResult.bucket,
          encryptionKeyId: encryptedData.keyId,
          encryptionNonce: encryptedData.nonce,
          size: Buffer.byteLength(data),
          checksum: encryptedData.checksum,
        },
      });

      // Log audit event
      await this.auditService.logEvent({
        userId,
        action: 'VAULT_ITEM_CREATED',
        resourceType: 'VAULT_ITEM',
        resourceId: itemId,
        metadata: {
          category,
          classification,
          size: vaultItem.size,
        },
      });

      this.logger.log(`Created vault item ${itemId} for user ${userId}`);
      
      return {
        id: vaultItem.id,
        category: vaultItem.category,
        classification: vaultItem.classification,
        metadata: vaultItem.metadata,
        size: vaultItem.size,
        createdAt: vaultItem.createdAt,
      };
    } catch (error) {
      this.logger.error(`Failed to create vault item for user ${userId}:`, error);
      throw new BadRequestException('Failed to create vault item');
    }
  }

  async getVaultItems(userId: string, query: VaultQueryDto) {
    try {
      const { category, limit = 50, offset = 0 } = query;
      
      const where = {
        userId,
        deletedAt: null,
        ...(category && { category }),
      };

      const [items, total] = await Promise.all([
        this.prisma.vaultItem.findMany({
          where,
          select: {
            id: true,
            category: true,
            classification: true,
            metadata: true,
            size: true,
            createdAt: true,
            updatedAt: true,
            lastAccessedAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: limit,
          skip: offset,
        }),
        this.prisma.vaultItem.count({ where }),
      ]);

      // Log audit event
      await this.auditService.logEvent({
        userId,
        action: 'VAULT_ITEMS_ACCESSED',
        resourceType: 'VAULT_ITEM',
        metadata: {
          count: items.length,
          category: category || 'all',
        },
      });

      return {
        items,
        total,
        limit,
        offset,
      };
    } catch (error) {
      this.logger.error(`Failed to get vault items for user ${userId}:`, error);
      throw new BadRequestException('Failed to retrieve vault items');
    }
  }

  async getVaultItem(userId: string, itemId: string) {
    try {
      const vaultItem = await this.prisma.vaultItem.findFirst({
        where: {
          id: itemId,
          userId,
          deletedAt: null,
        },
      });

      if (!vaultItem) {
        throw new NotFoundException('Vault item not found');
      }

      // Update last accessed timestamp
      await this.prisma.vaultItem.update({
        where: { id: itemId },
        data: { lastAccessedAt: new Date() },
      });

      // Log audit event
      await this.auditService.logEvent({
        userId,
        action: 'VAULT_ITEM_ACCESSED',
        resourceType: 'VAULT_ITEM',
        resourceId: itemId,
        metadata: {
          category: vaultItem.category,
          classification: vaultItem.classification,
        },
      });

      return {
        id: vaultItem.id,
        category: vaultItem.category,
        classification: vaultItem.classification,
        metadata: vaultItem.metadata,
        size: vaultItem.size,
        createdAt: vaultItem.createdAt,
        updatedAt: vaultItem.updatedAt,
        lastAccessedAt: vaultItem.lastAccessedAt,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to get vault item ${itemId} for user ${userId}:`, error);
      throw new BadRequestException('Failed to retrieve vault item');
    }
  }

  async downloadVaultItem(userId: string, itemId: string): Promise<StreamableFile> {
    try {
      const vaultItem = await this.prisma.vaultItem.findFirst({
        where: {
          id: itemId,
          userId,
          deletedAt: null,
        },
      });

      if (!vaultItem) {
        throw new NotFoundException('Vault item not found');
      }

      // Download encrypted data from S3
      const encryptedData = await this.s3Service.downloadData(vaultItem.s3Key);
      
      // Decrypt the data
      const decryptedData = await this.encryptionService.decryptData({
        data: encryptedData,
        keyId: vaultItem.encryptionKeyId,
        nonce: vaultItem.encryptionNonce,
      });

      // Update last accessed timestamp
      await this.prisma.vaultItem.update({
        where: { id: itemId },
        data: { lastAccessedAt: new Date() },
      });

      // Log audit event
      await this.auditService.logEvent({
        userId,
        action: 'VAULT_ITEM_DOWNLOADED',
        resourceType: 'VAULT_ITEM',
        resourceId: itemId,
        metadata: {
          category: vaultItem.category,
          size: vaultItem.size,
        },
      });

      return new StreamableFile(Buffer.from(decryptedData));
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to download vault item ${itemId} for user ${userId}:`, error);
      throw new BadRequestException('Failed to download vault item');
    }
  }

  async updateVaultItem(userId: string, itemId: string, updateVaultItemDto: UpdateVaultItemDto) {
    try {
      const existingItem = await this.prisma.vaultItem.findFirst({
        where: {
          id: itemId,
          userId,
          deletedAt: null,
        },
      });

      if (!existingItem) {
        throw new NotFoundException('Vault item not found');
      }

      const updatedItem = await this.prisma.vaultItem.update({
        where: { id: itemId },
        data: {
          ...updateVaultItemDto,
          updatedAt: new Date(),
        },
        select: {
          id: true,
          category: true,
          classification: true,
          metadata: true,
          size: true,
          createdAt: true,
          updatedAt: true,
          lastAccessedAt: true,
        },
      });

      // Log audit event
      await this.auditService.logEvent({
        userId,
        action: 'VAULT_ITEM_UPDATED',
        resourceType: 'VAULT_ITEM',
        resourceId: itemId,
        metadata: {
          changes: updateVaultItemDto,
        },
      });

      return updatedItem;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to update vault item ${itemId} for user ${userId}:`, error);
      throw new BadRequestException('Failed to update vault item');
    }
  }

  async deleteVaultItem(userId: string, itemId: string) {
    try {
      const vaultItem = await this.prisma.vaultItem.findFirst({
        where: {
          id: itemId,
          userId,
          deletedAt: null,
        },
      });

      if (!vaultItem) {
        throw new NotFoundException('Vault item not found');
      }

      // Soft delete from database (GDPR compliance)
      await this.prisma.vaultItem.update({
        where: { id: itemId },
        data: {
          deletedAt: new Date(),
          s3Key: null, // Clear S3 reference
        },
      });

      // Delete from S3 storage
      try {
        await this.s3Service.deleteData(vaultItem.s3Key);
      } catch (s3Error) {
        this.logger.warn(`Failed to delete S3 object ${vaultItem.s3Key}:`, s3Error);
      }

      // Log audit event
      await this.auditService.logEvent({
        userId,
        action: 'VAULT_ITEM_DELETED',
        resourceType: 'VAULT_ITEM',
        resourceId: itemId,
        metadata: {
          category: vaultItem.category,
          classification: vaultItem.classification,
          gdprCompliance: true,
        },
      });

      this.logger.log(`Deleted vault item ${itemId} for user ${userId} (GDPR erasure)`);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to delete vault item ${itemId} for user ${userId}:`, error);
      throw new BadRequestException('Failed to delete vault item');
    }
  }

  async exportUserData(userId: string) {
    try {
      // Get all user vault items
      const vaultItems = await this.prisma.vaultItem.findMany({
        where: {
          userId,
          deletedAt: null,
        },
        select: {
          id: true,
          category: true,
          classification: true,
          metadata: true,
          size: true,
          createdAt: true,
          updatedAt: true,
          lastAccessedAt: true,
          s3Key: true,
          encryptionKeyId: true,
          encryptionNonce: true,
        },
      });

      // Create export package
      const exportData = {
        userId,
        exportedAt: new Date().toISOString(),
        totalItems: vaultItems.length,
        items: vaultItems.map(item => ({
          id: item.id,
          category: item.category,
          classification: item.classification,
          metadata: item.metadata,
          size: item.size,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
          lastAccessedAt: item.lastAccessedAt,
        })),
      };

      // Log audit event
      await this.auditService.logEvent({
        userId,
        action: 'USER_DATA_EXPORTED',
        resourceType: 'USER_DATA',
        metadata: {
          totalItems: vaultItems.length,
          gdprPortability: true,
        },
      });

      this.logger.log(`Exported data for user ${userId}: ${vaultItems.length} items`);

      return {
        exportId: uuidv4(),
        status: 'completed',
        data: exportData,
      };
    } catch (error) {
      this.logger.error(`Failed to export data for user ${userId}:`, error);
      throw new BadRequestException('Failed to export user data');
    }
  }
}