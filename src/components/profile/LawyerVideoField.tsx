import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Trash2, Upload, Video, X } from 'lucide-react';
import {
  deleteStoredMedia,
  formatFileSize,
  uploadLawyerVideoFile,
  validateVideoFile,
} from '../../services/mediaService.ts';
import { OrbiButton, OrbiConfirmInline, OrbiFeedbackBanner } from '../ui/OrbiPrimitives.tsx';

export function LawyerVideoField({
  videoUrl,
  videoFileName,
  videoSize,
  onSave,
}: {
  videoUrl: string;
  videoFileName: string;
  videoSize?: number;
  onSave: (
    media: { url: string; fileName: string; mimeType: string; size: number } | null,
  ) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(false);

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

    const validationError = validateVideoFile(file);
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
    setProgress(5);

    try {
      const uploaded = await uploadLawyerVideoFile(pendingFile, (pct) => setProgress(pct));
      const oldFile = videoFileName;
      onSave({
        url: uploaded.url,
        fileName: uploaded.fileName,
        mimeType: uploaded.mimeType,
        size: uploaded.size,
      });
      if (oldFile && oldFile !== uploaded.fileName) {
        void deleteStoredMedia(oldFile);
      }
      clearPending();
      setSavedNotice('Video de presentación guardado correctamente.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible guardar el video.');
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmDelete = () => {
    const oldFile = videoFileName;
    onSave(null);
    setConfirmRemove(false);
    setSavedNotice('Video eliminado de tu perfil.');
    if (oldFile) {
      void deleteStoredMedia(oldFile);
    }
  };

  const activeVideoSrc = previewUrl || videoUrl;

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept=".mp4,.webm,video/mp4,video/webm"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Seleccionar video de presentación profesional"
      />

      {activeVideoSrc ? (
        <div className="space-y-3">
          <div className="overflow-hidden rounded-[12px] border border-[#DFD2F2] bg-[#160728] shadow-[0_16px_32px_-18px_rgba(22,7,40,0.45)]">
            <video
              key={activeVideoSrc}
              src={activeVideoSrc}
              controls
              preload="metadata"
              playsInline
              className="w-full max-h-[380px] object-contain bg-[#160728]"
            />
          </div>

          {pendingFile ? (
            <div className="space-y-3 bg-[#F8F5FC] border border-[#E5DAF6] rounded-lg p-4">
              <p className="text-[15px] font-medium text-[#1A0B2E]">
                Vista previa lista: <span className="text-[#43076E]">{pendingFile.name}</span>{' '}
                <span className="text-[#5B526B] font-normal">
                  ({formatFileSize(pendingFile.size)})
                </span>
              </p>

              {uploading && (
                <div className="space-y-1.5" role="status" aria-live="polite">
                  <div className="h-2.5 rounded-full bg-[#E9E0F6] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#55087C] to-[#C026D3] transition-all duration-150"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-sm text-[#4E455F] tabular-nums">
                    Guardando video… {progress}%
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <OrbiButton type="button" loading={uploading} onClick={handleSaveUpload}>
                  <Upload className="w-4 h-4" />
                  Guardar video
                </OrbiButton>
                <OrbiButton
                  type="button"
                  variant="secondary"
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
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-sm text-[#5B526B]">
                Video guardado{videoSize ? ` · ${formatFileSize(videoSize)}` : ''}. Visible en tu
                vista previa pública.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <OrbiButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => inputRef.current?.click()}
                >
                  <Video className="w-4 h-4" />
                  Reemplazar video
                </OrbiButton>
                {!confirmRemove && (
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
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-[12px] border border-dashed border-[#CEBCEB] bg-gradient-to-b from-[#FAF7FE] to-[#F3ECFC]/80 p-7 sm:p-8 text-center space-y-4 shadow-[inset_0_1px_3px_rgba(67,7,110,0.03)]">
          <div className="w-12 h-12 rounded-xl bg-white border border-[#E2D5F5] text-[#43076E] flex items-center justify-center mx-auto orbi-icon-well-soft">
            <Video className="w-6 h-6" strokeWidth={1.7} />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <p className="text-[16px] text-[#352C44] leading-[1.6]">
              Presenta tu experiencia, especialidades y metodología de enseñanza a través de un
              video breve
            </p>
            <p className="text-sm text-[#6B617E]">Formatos MP4 o WEBM · Máximo 40 MB.</p>
          </div>
          <div className="pt-1">
            <OrbiButton type="button" onClick={() => inputRef.current?.click()}>
              <Upload className="w-4 h-4" />
              Subir video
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

      {confirmRemove && (
        <OrbiConfirmInline
          message="¿Eliminar tu video de presentación?"
          confirmLabel="Eliminar video"
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmRemove(false)}
        />
      )}

      {error && (
        <OrbiFeedbackBanner
          tone="error"
          title="No se pudo cargar el video"
          description={error}
          onDismiss={() => setError('')}
        />
      )}
    </div>
  );
}
