// ═══════════════════════════════════════════════════════════════
//  ImageStore — keeps uploaded images as in-memory blobs and hands
//  out short ids (img:<id>) that are embedded in the Markdown. On
//  export the ids are swapped for blob URLs (preview) or base64
//  (standalone HTML / EPUB).
// ═══════════════════════════════════════════════════════════════
import type { StoredImage } from './types.js';

class ImageStore {
  private readonly store = new Map<string, StoredImage>();

  add(blob: Blob, mimeType: string, w: number, h: number): string {
    const id = 'img_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    const blobUrl = URL.createObjectURL(blob);
    this.store.set(id, { blobUrl, blob, mimeType, w, h });
    return id;
  }

  get(id: string): StoredImage | undefined {
    return this.store.get(id);
  }

  /** Compress an uploaded file onto a canvas and store it; resolves the new id. */
  compressAndStore(file: File, maxW = 800, quality = 0.85): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxW) { h = Math.round((h * maxW) / w); w = maxW; }
          const cv = document.createElement('canvas');
          cv.width = w;
          cv.height = h;
          cv.getContext('2d')!.drawImage(img, 0, 0, w, h);
          const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          cv.toBlob((blob) => {
            if (!blob) { reject(new Error('canvas toBlob failed')); return; }
            resolve(this.add(blob, mime, w, h));
          }, mime, quality);
        };
        img.src = e.target!.result as string;
      };
      reader.readAsDataURL(file);
    });
  }

  /** Resolve img:<id> refs in Markdown to blob URLs (preview) or base64 (export). */
  async resolveRefs(md: string, toBase64 = false): Promise<string> {
    if (!toBase64) {
      return md.replace(/img:(\S+?)(?=\)|"|\s)/g, (m, id: string) => {
        const e = this.store.get(id);
        return e ? e.blobUrl : m;
      });
    }
    const ids = [...md.matchAll(/img:(\S+?)(?=\)|"|\s)/g)].map((m) => m[1]!);
    const uniq = [...new Set(ids)];
    const pairs = await Promise.all(
      uniq.map(async (id) => [id, await this.idToBase64(id)] as const),
    );
    let out = md;
    pairs.forEach(([id, b64]) => { out = out.split('img:' + id).join(b64); });
    return out;
  }

  private async idToBase64(id: string): Promise<string> {
    const entry = this.store.get(id);
    if (!entry) return id;
    return blobToBase64(entry.blob);
  }
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(fr.result as string);
    fr.onerror = rej;
    fr.readAsDataURL(blob);
  });
}

export const imageStore = new ImageStore();
