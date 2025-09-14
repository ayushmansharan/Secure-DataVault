import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { KMSClient, GenerateDataKeyCommand, DecryptCommand } from '@aws-sdk/client-kms';
import * as crypto from 'crypto';

export interface EncryptedData {
  data: Buffer;
  keyId: string;
  nonce: string;
  checksum: string;
}

export interface DecryptParams {
  data: Buffer;
  keyId: string;
  nonce: string;
}

@Injectable()
export class EncryptionService {
  private readonly logger = new Logger(EncryptionService.name);
  private readonly kmsClient: KMSClient;
  private readonly masterKeyId: string;

  constructor(private readonly configService: ConfigService) {
    this.kmsClient = new KMSClient({
      region: this.configService.get('AWS_REGION', 'us-east-1'),
      credentials: {
        accessKeyId: this.configService.get('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.get('AWS_SECRET_ACCESS_KEY'),
      },
    });
    
    this.masterKeyId = this.configService.get('AWS_KMS_KEY_ID');
    if (!this.masterKeyId) {
      throw new Error('AWS_KMS_KEY_ID is required for encryption service');
    }
  }

  async encryptData(plaintext: string, userId: string): Promise<EncryptedData> {
    try {
      // Generate data encryption key (DEK) for this user/data item
      const generateKeyCommand = new GenerateDataKeyCommand({
        KeyId: this.masterKeyId,
        KeyUsage: 'ENCRYPT_DECRYPT',
        KeySpec: 'AES_256',
        EncryptionContext: {
          userId,
          service: 'datatrust-vault',
          purpose: 'data-encryption',
        },
      });

      const { Plaintext: dekPlaintext, CiphertextBlob: dekEncrypted } = 
        await this.kmsClient.send(generateKeyCommand);

      if (!dekPlaintext || !dekEncrypted) {
        throw new Error('Failed to generate data encryption key');
      }

      // Generate random nonce for AES-GCM
      const nonce = crypto.randomBytes(12);
      
      // Create cipher with AES-256-GCM
      const cipher = crypto.createCipherGCM('aes-256-gcm', dekPlaintext);
      cipher.setAAD(Buffer.from(userId)); // Additional authenticated data

      // Encrypt the plaintext
      const encryptedData = Buffer.concat([
        cipher.update(plaintext, 'utf8'),
        cipher.final(),
      ]);

      // Get authentication tag
      const authTag = cipher.getAuthTag();
      
      // Combine encrypted data with auth tag
      const finalEncryptedData = Buffer.concat([encryptedData, authTag]);
      
      // Generate checksum for integrity verification
      const checksum = crypto
        .createHash('sha256')
        .update(finalEncryptedData)
        .digest('hex');

      // Store the encrypted DEK as the keyId reference
      const keyId = dekEncrypted.toString('base64');

      this.logger.log(`Data encrypted for user ${userId}, size: ${finalEncryptedData.length} bytes`);

      return {
        data: finalEncryptedData,
        keyId,
        nonce: nonce.toString('base64'),
        checksum,
      };
    } catch (error) {
      this.logger.error(`Encryption failed for user ${userId}:`, error);
      throw new Error('Data encryption failed');
    }
  }

  async decryptData(params: DecryptParams): Promise<string> {
    try {
      const { data, keyId, nonce } = params;
      
      // Decrypt the DEK using KMS
      const dekEncrypted = Buffer.from(keyId, 'base64');
      const decryptKeyCommand = new DecryptCommand({
        CiphertextBlob: dekEncrypted,
      });

      const { Plaintext: dekPlaintext } = await this.kmsClient.send(decryptKeyCommand);
      
      if (!dekPlaintext) {
        throw new Error('Failed to decrypt data encryption key');
      }

      // Extract auth tag (last 16 bytes) and encrypted data
      const authTagLength = 16;
      const encryptedData = data.subarray(0, data.length - authTagLength);
      const authTag = data.subarray(data.length - authTagLength);
      
      // Create decipher
      const nonceBuffer = Buffer.from(nonce, 'base64');
      const decipher = crypto.createDecipherGCM('aes-256-gcm', dekPlaintext);
      decipher.setAuthTag(authTag);

      // Decrypt the data
      const decryptedData = Buffer.concat([
        decipher.update(encryptedData),
        decipher.final(),
      ]);

      this.logger.log(`Data decrypted successfully, size: ${decryptedData.length} bytes`);

      return decryptedData.toString('utf8');
    } catch (error) {
      this.logger.error('Decryption failed:', error);
      throw new Error('Data decryption failed');
    }
  }

  async rotateUserKeys(userId: string): Promise<string> {
    try {
      // Generate new DEK for user
      const generateKeyCommand = new GenerateDataKeyCommand({
        KeyId: this.masterKeyId,
        KeyUsage: 'ENCRYPT_DECRYPT',
        KeySpec: 'AES_256',
        EncryptionContext: {
          userId,
          service: 'datatrust-vault',
          purpose: 'key-rotation',
          timestamp: new Date().toISOString(),
        },
      });

      const { CiphertextBlob: newDekEncrypted } = 
        await this.kmsClient.send(generateKeyCommand);

      if (!newDekEncrypted) {
        throw new Error('Failed to generate new encryption key');
      }

      const newKeyId = newDekEncrypted.toString('base64');
      
      this.logger.log(`Generated new encryption key for user ${userId}`);
      
      return newKeyId;
    } catch (error) {
      this.logger.error(`Key rotation failed for user ${userId}:`, error);
      throw new Error('Key rotation failed');
    }
  }

  generateChecksum(data: Buffer): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  verifyChecksum(data: Buffer, expectedChecksum: string): boolean {
    const actualChecksum = this.generateChecksum(data);
    return crypto.timingSafeEqual(
      Buffer.from(actualChecksum, 'hex'),
      Buffer.from(expectedChecksum, 'hex')
    );
  }
}