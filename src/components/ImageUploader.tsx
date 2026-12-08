import React, { useRef, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';

interface ImageUploaderProps {
  label: string;
  helperText?: string;
  value: string;
  adminToken: string;
  onChange: (newUrl: string) => void | Promise<void>;
  allowRemove?: boolean;
  previewAspect?: 'square' | 'landscape' | 'portrait';
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export function ImageUploader({
  label,
  helperText,
  value,
  adminToken,
  onChange,
  allowRemove = false,
  previewAspect = 'landscape',
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Please choose a JPG, PNG, WebP, or GIF image.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('Image is too large. Please select a file under 5 MB.');
      return;
    }

    setUploading(true);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = typeof reader.result === 'string' ? reader.result : '';
          const idx = result.indexOf(',');
          resolve(idx >= 0 ? result.slice(idx + 1) : result);
        };
        reader.onerror = () => reject(new Error('Could not read file from your device.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataBase64,
        }),
      });

      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        throw new Error(json.error || 'Upload failed. Please try again.');
      }

      await onChange(json.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload picture.');
    } finally {
      setUploading(false);
    }
  }

  const previewClass =
    previewAspect === 'square'
      ? 'w-20 h-20 object-contain bg-white'
      : previewAspect === 'portrait'
        ? 'w-24 h-32 object-cover'
        : 'w-36 h-24 object-cover';

  return (
    <div className="p-4 bg-[#FAF8F3] border border-[#E6E0D4] rounded-lg space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#795238]">{label}</p>
          {helperText && <p className="text-[11px] text-[#242424]/70 mt-0.5">{helperText}</p>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {value ? (
          <img
            src={value}
            alt={label}
            referrerPolicy="no-referrer"
            className={`${previewClass} rounded border border-[#E6E0D4] shrink-0`}
          />
        ) : (
          <div
            className={`${previewClass} rounded border border-dashed border-[#795238]/40 bg-white flex items-center justify-center text-[11px] text-[#795238]/75 text-center px-2 shrink-0`}
          >
            No image uploaded
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileSelect}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#174C35] hover:bg-[#23643F] disabled:opacity-60 rounded transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : value ? 'Replace Picture' : 'Upload from Device'}</span>
          </button>

          {allowRemove && value && (
            <button
              type="button"
              disabled={uploading}
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-2.5 py-1.5">
          {error}
        </p>
      )}
    </div>
  );
}
