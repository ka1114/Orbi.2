export interface UploadedMedia {
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
}

export const AVATAR_ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export const VIDEO_ALLOWED_TYPES = ['video/mp4', 'video/webm'];
export const VIDEO_MAX_BYTES = 40 * 1024 * 1024; // 40 MB

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function validateAvatarFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  const validExt = /\.(jpe?g|png|webp)$/.test(lowerName);
  if (!AVATAR_ALLOWED_TYPES.includes(file.type) && !validExt) {
    return 'Usa una imagen en formato JPG, JPEG, PNG o WEBP.';
  }
  if (file.size === 0) {
    return 'El archivo seleccionado está vacío.';
  }
  if (file.size > AVATAR_MAX_BYTES) {
    return 'La fotografía supera el límite permitido de 5 MB.';
  }
  return null;
}

export function validateVideoFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  const validExt = /\.(mp4|webm)$/.test(lowerName);
  if (!VIDEO_ALLOWED_TYPES.includes(file.type) && !validExt) {
    return 'Usa un video en formato MP4 o WEBM.';
  }
  if (file.size === 0) {
    return 'El archivo de video está vacío.';
  }
  if (file.size > VIDEO_MAX_BYTES) {
    return 'El video supera el límite permitido de 40 MB.';
  }
  return null;
}

function resolveMimeType(file: File, fallback: string): string {
  if (file.type) {
    if (file.type === 'image/jpg') return 'image/jpeg';
    return file.type;
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.mp4')) return 'video/mp4';
  if (lower.endsWith('.webm')) return 'video/webm';
  return fallback;
}

function uploadBinaryWithProgress(
  endpoint: string,
  file: File,
  mimeType: string,
  onProgress?: (percent: number) => void,
): Promise<UploadedMedia> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);
    xhr.setRequestHeader('Content-Type', mimeType);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
      }
    };

    xhr.onload = () => {
      let data: Partial<UploadedMedia> & { error?: string } = {};
      try {
        data = JSON.parse(xhr.responseText || '{}');
      } catch {
        data = {};
      }
      if (xhr.status >= 200 && xhr.status < 300 && data.url && data.fileName) {
        if (onProgress) onProgress(100);
        resolve({
          url: data.url,
          fileName: data.fileName,
          mimeType: data.mimeType || mimeType,
          size: typeof data.size === 'number' ? data.size : file.size,
        });
      } else {
        reject(new Error(data.error || 'No fue posible subir el archivo. Intenta nuevamente.'));
      }
    };

    xhr.onerror = () => {
      reject(new Error('No se pudo conectar con el servidor para guardar el archivo.'));
    };

    xhr.send(file);
  });
}

export function uploadAvatarFile(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<UploadedMedia> {
  const mime = resolveMimeType(file, 'image/jpeg');
  return uploadBinaryWithProgress('/api/media/avatar', file, mime, onProgress);
}

export function uploadLawyerVideoFile(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<UploadedMedia> {
  const mime = resolveMimeType(file, 'video/mp4');
  return uploadBinaryWithProgress('/api/media/video', file, mime, onProgress);
}

export async function deleteStoredMedia(fileName?: string): Promise<void> {
  if (!fileName) return;
  try {
    await fetch(`/api/media/${encodeURIComponent(fileName)}`, { method: 'DELETE' });
  } catch {
    // Non-fatal cleanup error; UI state is already cleared.
  }
}
