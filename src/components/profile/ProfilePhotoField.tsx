import React, { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, Trash2, Upload, X } from 'lucide-react';
import {
  deleteStoredMedia,
  formatFileSize,
  uploadAvatarFile,
  validateAvatarFile,
} from '../../services/mediaService.ts';
import { OrbiButton, OrbiConfirmInline, OrbiFeedbackBanner } from '../ui/OrbiPrimitives.tsx';

function getInitials(name: string, fallback: string) {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function ProfilePhotoField({
  displayName,
  fallbackInitials,
  avatarUrl,
  avatarFileName,
  label = 'Fotografía de perfil',
  helper = 'JPG, PNG o WEBP · Máximo 5 MB.',
  onSave,
}: {
  displayName: string;
  fallbackInitials: string;
  avatarUrl: string;
  avatarFileName: string;
  label?: string;
  helper?: string;
  onSave: (media: { url: string; fileName: string } | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [imageBroken, setImageBroken] = useState(false);

  useEffect(() => {
    setImageBroken(false);
  }, [avatarUrl, previewUrl]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const clearPending = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setPendingFile(null);
    setProgress(0);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setSavedNotice('');
    setConfirmRemove(false);

    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateAvatarFile(file);
    if (validationError) {
      setError(validationError);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSaveUpload = async () => {
    if (!pendingFile) return;
    setError('');
    setSavedNotice('');
    setUploading(true);
    setProgress(8);

    try {
      const uploaded = await uploadAvatarFile(pendingFile, (pct) => setProgress(pct));
      const oldFile = avatarFileName;
      onSave({ url: uploaded.url, fileName: uploaded.fileName });
      if (oldFile && oldFile !== uploaded.fileName) {
        void deleteStoredMedia(oldFile);
      }
      clearPending();
      setSavedNotice('Fotografía guardada correctamente.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible guardar la fotografía.');
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmDelete = async () => {
    const oldFile = avatarFileName;
    onSave(null);
    setConfirmRemove(false);
    setSavedNotice('Fotografía eliminada.');
    if (oldFile) {
      void deleteStoredMedia(oldFile);
    }
  };

  const activeSrc = previewUrl || (!imageBroken ? avatarUrl : '');
  const initials = getInitials(displayName, fallbackInitials);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        {/* Portrait Avatar Frame */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-white ring-1 ring-[#DFD2F2] bg-gradient-to-br from-[#F4ECFE] to-[#EAE0FA] text-[#43076E] flex items-center justify-center shrink-0 shadow-[0_12px_26px_-12px_rgba(67,7,110,0.3)]">
          {activeSrc ? (
            <img
              src={activeSrc}
              alt={pendingFile ? 'Vista previa de la fotografía seleccionada' : `Fotografía de ${displayName || 'perfil'}`}
              className="w-full h-full object-cover object-top"
              onError={() => {
                if (!previewUrl) setImageBroken(true);
              }}
            />
          ) : (
            <span className="font-display text-[28px] sm:text-[32px] font-semibold select-none">
              {initials}
            </span>
          )}
        </div>

        {/* Controls */}
        <div className="space-y-2.5 flex-1 min-w-0">
          <div>
            <p className="text-[17px] font-semibold text-[#1A0B2E] font-display leading-snug">
              {label}
            </p>
            <p className="text-[14.5px] text-[#5B526B] mt-0.5">{helper}</p>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Seleccionar fotografía de perfil"
          />

          {!pendingFile ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <OrbiButton
                type="button"
                variant={avatarUrl ? 'secondary' : 'primary'}
                size="sm"
                onClick={() => inputRef.current?.click()}
              >
                <Camera className="w-4 h-4" />
                {avatarUrl ? 'Cambiar fotografía' : 'Subir fotografía'}
              </OrbiButton>

              {avatarUrl && !confirmRemove && (
                <OrbiButton
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSavedNotice('');
                    setConfirmRemove(true);
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                  Eliminar
                </OrbiButton>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="text-sm text-[#43076E] font-medium truncate">
                Vista previa: {pendingFile.name} ({formatFileSize(pendingFile.size)})
              </p>

              {uploading && (
                <div className="space-y-1 max-w-xs" role="status" aria-live="polite">
                  <div className="h-2 rounded-full bg-[#EFE9F8] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#55087C] to-[#C026D3] transition-all duration-150"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-sm text-[#5B526B] tabular-nums">Subiendo… {progress}%</p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <OrbiButton
                  type="button"
                  size="sm"
                  loading={uploading}
                  onClick={handleSaveUpload}
                >
                  <Upload className="w-4 h-4" />
                  Guardar fotografía
                </OrbiButton>
                <OrbiButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={uploading}
                  onClick={() => {
                    clearPending();
                    setError('');
                  }}
                >
                  <X className="w-4 h-4" />
                  Cancelar
                </OrbiButton>
              </div>
            </div>
          )}

          {savedNotice && (
            <p role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#43076E]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {savedNotice}
            </p>
          )}
        </div>
      </div>

      {confirmRemove && (
        <OrbiConfirmInline
          message="¿Eliminar tu fotografía de perfil actual?"
          confirmLabel="Eliminar foto"
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmRemove(false)}
        />
      )}

      {error && (
        <OrbiFeedbackBanner
          tone="error"
          title="No se pudo cargar la fotografía"
          description={error}
          onDismiss={() => setError('')}
        />
      )}
    </div>
  );
}
