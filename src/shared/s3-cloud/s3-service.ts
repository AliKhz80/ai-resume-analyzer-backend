import {
  Injectable,
  InternalServerErrorException,
  OnModuleInit,
} from '@nestjs/common';
import {
  CreateBucketCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import {
  AWS_ACCESS_KEY_ID,
  AWS_CUSTOM_ENDPOINT,
  AWS_REGION,
  AWS_S3_BUCKET_NAME,
  AWS_SECRET_ACCESS_KEY,
} from '../../main';

@Injectable()
export class S3Service implements OnModuleInit {
  private s3Client: S3Client;
  private bucketName: string;

  constructor() {
    this.bucketName = AWS_S3_BUCKET_NAME;
    const endpoint = AWS_CUSTOM_ENDPOINT;

    this.s3Client = new S3Client({
      region: AWS_REGION,
      endpoint: endpoint || undefined,
      forcePathStyle: true, // Absolutely mandatory for MinIO local resolution
      credentials: {
        accessKeyId: AWS_ACCESS_KEY_ID,
        secretAccessKey: AWS_SECRET_ACCESS_KEY,
      },
    });
  }

  // Automatically check for and create the target bucket in MinIO on startup
  async onModuleInit() {
    try {
      await this.s3Client.send(
        new HeadBucketCommand({ Bucket: this.bucketName }),
      );
      console.log(`Bucket "${this.bucketName}" already exists in MinIO.`);
    } catch (error) {
      try {
        await this.s3Client.send(
          new CreateBucketCommand({ Bucket: this.bucketName }),
        );
        console.log(
          `Successfully created bucket "${this.bucketName}" in MinIO.`,
        );
      } catch (creationError) {
        console.error(
          'Failed to auto-create local MinIO bucket:',
          creationError.message,
        );
      }
    }
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    const fileKey = `${Date.now()}-${file.originalname}`;

    try {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.bucketName,
          Key: fileKey,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );

      // Point back to localhost:9000 for local file access requests outside Docker
      const baseUrl = process.env.AWS_CUSTOM_ENDPOINT
        ? `http://localhost:9000/${this.bucketName}`
        : `https://${this.bucketName}.s3.${process.env.AWS_REGION}.amazonaws.com`;

      return `${baseUrl}/${fileKey}`;
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to upload file to MinIO',
        error.message,
      );
    }
  }
}
