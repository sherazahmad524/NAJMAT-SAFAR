import { jsPDF } from 'jspdf';

export interface FileDownloadResult {
  ok: boolean;
  error?: string;
}

/**
 * Normalizes text for jsPDF standard WinAnsi (Helvetica/Times/Courier) fonts.
 * Replaces unsupported glyphs (such as Arabic script or emojis) with safe ASCII equivalents
 * so jsPDF never outputs garbled Latin-1 bytes or throws encoding errors.
 */
export function sanitizePdfText(value: unknown, fallback = ''): string {
  if (value === null || value === undefined) return fallback;
  const raw = String(value)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/[\u2022\u00B7]/g, '-')
    .replace(/\u2192/g, '->')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    // Strip non-WinAnsi characters (Arabic, emojis, etc.) to avoid garbled glyph output
    .replace(/[^\x20-\x7E\xA1-\xFF\n\r\t]/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

  return raw || fallback;
}

/**
 * Triggers a clean browser download for any Blob without ever calling window.open(..., '_blank')
 * or opening a broken blank/downloading tab view inside iframes.
 */
export function downloadBlobFile(blob: Blob, filename: string): FileDownloadResult {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { ok: false, error: 'Download is only available in a browser environment.' };
  }

  let objectUrl: string | null = null;
  try {
    objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = filename;
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';

    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    // Keep object URL alive long enough for the browser download manager to consume the stream
    const urlToRevoke = objectUrl;
    window.setTimeout(() => {
      try {
        URL.revokeObjectURL(urlToRevoke);
      } catch {
        // ignore cleanup errors
      }
    }, 60_000);

    return { ok: true };
  } catch (err) {
    if (objectUrl) {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // ignore
      }
    }
    const message = err instanceof Error ? err.message : 'Unable to trigger file download.';
    return { ok: false, error: message };
  }
}

/**
 * Saves a jsPDF document directly via Blob + <a download>, bypassing jsPDF's internal FileSaver
 * setTimeout / window.open('_blank') fallback that can spawn a broken new tab view in iframes.
 */
export function saveJsPdfDocument(doc: jsPDF, filename: string): FileDownloadResult {
  try {
    const rawBlob = doc.output('blob');
    const pdfBlob =
      rawBlob.type === 'application/pdf'
        ? rawBlob
        : new Blob([rawBlob], { type: 'application/pdf' });
    return downloadBlobFile(pdfBlob, filename);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate PDF document.';
    return { ok: false, error: message };
  }
}

export function downloadCsvContent(csvBody: string, filename: string): FileDownloadResult {
  const bomContent = csvBody.startsWith('\uFEFF') ? csvBody : `\uFEFF${csvBody}`;
  const blob = new Blob([bomContent], { type: 'text/csv;charset=utf-8;' });
  return downloadBlobFile(blob, filename);
}

export function downloadJsonData(data: unknown, filename: string): FileDownloadResult {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
  return downloadBlobFile(blob, filename);
}
