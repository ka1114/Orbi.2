export function formatCop(amount: number): string {
  if (amount <= 0) return 'Gratuito';
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatShortDate(isoOrDate: string): string {
  if (!isoOrDate) return '';
  const normalized = isoOrDate.length === 10 ? `${isoOrDate}T12:00:00` : isoOrDate;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoOrDate;
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatTimeShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export const DAYS_OF_WEEK = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

export const LEGAL_AREAS = [
  'Todas',
  'Derecho Constitucional',
  'Derecho Civil',
  'Derecho Penal',
  'Derecho Laboral',
  'Derecho Comercial',
  'Derecho Administrativo',
  'Derecho Procesal',
  'Derecho Internacional',
];

export function downloadAsWordDoc(title: string, content: string, disclaimer: string) {
  const escaped = content
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br/>');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>${title}</title>
        <style>
          body { font-family: Georgia, serif; font-size: 12pt; line-height: 1.6; color: #18181B; margin: 2.5cm; }
          .disclaimer { font-family: Arial, sans-serif; font-size: 9pt; color: #52525B; border-top: 1px solid #D4D4D8; margin-top: 32pt; padding-top: 8pt; }
        </style>
      </head>
      <body>
        <div>${escaped}</div>
        <div class="disclaimer"><strong>Nota orientativa ORBI:</strong> ${disclaimer}</div>
      </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function printLegalDocumentAsPdf(title: string, content: string, disclaimer: string) {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const escaped = content
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br/>');

  const doc = iframe.contentWindow?.document;
  if (doc) {
    doc.open();
    doc.write(`<!doctype html>
      <html lang="es">
      <head>
        <title>${title}</title>
        <style>
          @page { margin: 2.5cm; }
          body { font-family: "Times New Roman", serif; font-size: 12pt; line-height: 1.65; color: #18181B; }
          .footer { font-family: sans-serif; font-size: 8.5pt; color: #52525B; border-top: 1px solid #E4E4E7; margin-top: 28pt; padding-top: 8pt; }
        </style>
      </head>
      <body>
        <div>${escaped}</div>
        <div class="footer">Documento orientativo generado en ORBI. ${disclaimer}</div>
      </body>
      </html>`);
    doc.close();
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
  }
  setTimeout(() => {
    document.body.removeChild(iframe);
  }, 1500);
}
