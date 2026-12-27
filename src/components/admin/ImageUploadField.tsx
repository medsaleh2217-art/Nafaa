import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { uploadAssociationImage } from '../../lib/firestoreService';
import {
  getFriendlyErrorMessage,
  isSafeHttpOrLocalUrl,
  validateImageUploadMeta,
} from '../../utils/association';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  helperText?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  helperText,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    setPreviewFailed(false);
  }, [value]);

  const safePreview = isSafeHttpOrLocalUrl(value) && !previewFailed;

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');

    const check = validateImageUploadMeta(file.type, file.size);
    if (!check.ok) {
      setError(check.error || 'ملف غير صالح.');
      return;
    }

    setUploading(true);
    try {
      const url = await uploadAssociationImage(file);
      onChange(url);
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'فشل رفع الصورة.'));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[#064E3B]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          dir="ltr"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/uploads/... أو https://..."
          className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm text-[#0F2419] focus:outline-none focus:border-[#047857] focus:bg-white"
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#F2F6F3] border border-[#CFE0D5] text-sm font-medium text-[#064E3B] hover:bg-[#E4ECE7] disabled:opacity-60 cursor-pointer whitespace-nowrap"
        >
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'جاري الرفع...' : 'رفع صورة'}</span>
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={`إزالة ${label}`}
            className="inline-flex items-center justify-center px-3 py-2.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
      {helperText && <p className="text-xs text-[#607668]">{helperText}</p>}
      {error && <p className="text-xs text-red-700">{error}</p>}
      {value && safePreview && (
        <div className="mt-2 w-40 h-28 rounded-lg overflow-hidden border border-[#E2E8E3] bg-[#F2F6F3]">
          <img
            src={value}
            alt={label}
            onError={() => setPreviewFailed(true)}
            className="w-full h-full object-contain bg-white"
          />
        </div>
      )}
      {value && !safePreview && (
        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          تعذر معاينة الرابط الحالي. تأكد من صحة رابط الصورة (https:// أو /uploads/...).
        </p>
      )}
    </div>
  );
}
