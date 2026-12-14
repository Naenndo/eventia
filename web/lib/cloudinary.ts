import { v2 as cloudinary } from 'cloudinary';

export interface UploadResult {
  url: string;
  public_id: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
  moderation?: {
    status: 'approved' | 'rejected' | 'pending';
    response?: any;
  };
}

export async function uploadImage(file: Buffer, folder: string = 'mi-agenda'): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          { width: 1200, height: 1200, crop: 'limit' },
          { quality: 'auto:good' },
          { fetch_format: 'auto' }
        ],
        moderation: 'aws_rek',
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else if (result) {
          if ((result.moderation as any)?.[0]?.status === 'rejected') {
            cloudinary.uploader.destroy(result.public_id);
            reject(new Error('La imagen fue rechazada por contenido inapropiado'));
          } else {
            resolve({
              url: result.secure_url,
              public_id: result.public_id,
              width: result.width,
              height: result.height,
              format: result.format,
              bytes: result.bytes,
              moderation: result.moderation?.[0] as any
            });
          }
        }
      }
    );
    stream.end(file);
  });
}

export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

export async function uploadVideo(file: Buffer, folder: string = 'mi-agenda/videos'): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'video',
        transformation: [
          { width: 1280, height: 720, crop: 'limit' },
          { quality: 'auto:good' }
        ],
        moderation: 'aws_rek',
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else if (result) {
          if ((result.moderation as any)?.[0]?.status === 'rejected') {
            cloudinary.uploader.destroy(result.public_id, { resource_type: 'video' });
            reject(new Error('El video fue rechazado por contenido inapropiado'));
          } else {
            resolve({
              url: result.secure_url,
              public_id: result.public_id,
              width: result.width,
              height: result.height,
              format: result.format,
              bytes: result.bytes,
              moderation: result.moderation?.[0] as any
            });
          }
        }
      }
    );
    stream.end(file);
  });
}
