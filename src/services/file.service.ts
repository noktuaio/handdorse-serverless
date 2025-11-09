import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';
import env from '@/config/env';
import logger from '@/utils/logger';

export class FileService {
  private static readonly UPLOAD_DIR = path.resolve(env.UPLOAD_PATH);
  private static readonly ANIMALS_DIR = path.join(this.UPLOAD_DIR, 'animals');

  static async saveAnimalPhotos(files: Express.Multer.File[]): Promise<string[]> {
    const savedFiles: string[] = [];

    try {
      // Ensure directory exists
      await fs.mkdir(this.ANIMALS_DIR, { recursive: true });

      for (const file of files) {
        const filename = this.generateFilename(file.originalname);
        const filepath = path.join(this.ANIMALS_DIR, filename);

        // Optimize image with Sharp
        await sharp(file.buffer)
          .resize(1200, 1200, {
            fit: 'inside',
            withoutEnlargement: true,
          })
          .jpeg({
            quality: 85,
            progressive: true,
          })
          .toFile(filepath);

        savedFiles.push(filename);
        logger.info(`Saved animal photo: ${filename}`);
      }

      return savedFiles;
    } catch (error) {
      logger.error('Error saving animal photos:', error);
      
      // Cleanup any files that were saved before the error
      await this.deleteAnimalPhotos(savedFiles);
      
      throw new Error('Failed to save photos');
    }
  }

  static async deleteAnimalPhotos(filenames: string[]): Promise<void> {
    for (const filename of filenames) {
      try {
        const filepath = path.join(this.ANIMALS_DIR, this.extractFilename(filename));
        await fs.unlink(filepath);
        logger.info(`Deleted animal photo: ${filename}`);
      } catch (error) {
        logger.warn(`Failed to delete photo ${filename}:`, error);
      }
    }
  }

  static async getAnimalPhotoPath(filename: string): Promise<string> {
    const filepath = path.join(this.ANIMALS_DIR, this.extractFilename(filename));
    
    try {
      await fs.access(filepath);
      return filepath;
    } catch (error) {
      throw new Error(`Photo not found: ${filename}`);
    }
  }

  static generateFilename(originalName: string): string {
    const timestamp = Date.now();
    const random = Math.round(Math.random() * 1E9);
    const ext = path.extname(originalName).toLowerCase();
    
    return `animal-${timestamp}-${random}${ext}`;
  }

  private static extractFilename(urlOrFilename: string): string {
    // If it's a URL, extract the filename
    if (urlOrFilename.includes('/')) {
      return path.basename(urlOrFilename);
    }
    
    return urlOrFilename;
  }

  static getPublicUrl(filename: string): string {
    return `${env.APP_URL}/uploads/animals/${filename}`;
  }

  static async createThumbnail(
    sourceFile: Express.Multer.File,
    width = 300,
    height = 300
  ): Promise<Buffer> {
    return sharp(sourceFile.buffer)
      .resize(width, height, {
        fit: 'cover',
        position: 'center',
      })
      .jpeg({
        quality: 80,
      })
      .toBuffer();
  }

  static async validateImageFile(file: Express.Multer.File): Promise<boolean> {
    try {
      const metadata = await sharp(file.buffer).metadata();
      
      // Check if it's a valid image
      if (!metadata.width || !metadata.height) {
        return false;
      }

      // Check dimensions (optional limits)
      const maxDimension = 5000;
      if (metadata.width > maxDimension || metadata.height > maxDimension) {
        return false;
      }

      return true;
    } catch (error) {
      logger.warn('Image validation failed:', error);
      return false;
    }
  }
}
