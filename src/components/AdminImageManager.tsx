import React, { useState } from 'react';
import {
  Image as ImageIcon,
  Upload,
  Trash2,
  Plus,
  FolderOpen,
  Link2,
  Check,
  ArrowUpCircle,
  X,
} from 'lucide-react';
import {
  LIBRARY_IMAGE_OPTIONS,
  LibraryImageOption,
  getCleanImageUrl,
  handleImageFallback,
} from '../utils/imageUtils';

interface AdminImageManagerProps {
  title?: string;
  primaryImage?: string;
  imageRemoved?: boolean;
  additionalImages?: string[];
  defaultLibraryCategory?: LibraryImageOption['category'] | 'All';
  onChangePrimary: (image: string, removed: boolean) => void;
  onChangeAdditional: (images: string[]) => void;
}

async function readFileAsCompressedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const rawUrl = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const AdminImageManager: React.FC<AdminImageManagerProps> = ({
  title = 'Primary Photo & Image Gallery',
  primaryImage = '',
  imageRemoved = false,
  additionalImages = [],
  defaultLibraryCategory = 'All',
  onChangePrimary,
  onChangeAdditional,
}) => {
  const [replaceUrlInput, setReplaceUrlInput] = useState('');
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
  const [showLibrary, setShowLibrary] = useState(false);
  const [libraryFilter, setLibraryFilter] = useState<LibraryImageOption['category'] | 'All'>(
    defaultLibraryCategory
  );

  const hasPrimary = Boolean(primaryImage && primaryImage.trim()) && !imageRemoved;

  const handlePrimaryFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsCompressedDataUrl(file);
    onChangePrimary(dataUrl, false);
    setReplaceUrlInput('');
    e.target.value = '';
  };

  const handleApplyReplaceUrl = () => {
    const trimmed = replaceUrlInput.trim();
    if (!trimmed) return;
    onChangePrimary(trimmed, false);
    setReplaceUrlInput('');
  };

  const handleAddGalleryFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const uploaded = await Promise.all(files.map(readFileAsCompressedDataUrl));
    onChangeAdditional([...additionalImages, ...uploaded]);
    e.target.value = '';
  };

  const handleAddGalleryUrl = () => {
    const trimmed = galleryUrlInput.trim();
    if (!trimmed) return;
    if (!hasPrimary) {
      onChangePrimary(trimmed, false);
    } else {
      onChangeAdditional([...additionalImages, trimmed]);
    }
    setGalleryUrlInput('');
  };

  const handleRemoveGalleryAt = (index: number) => {
    onChangeAdditional(additionalImages.filter((_, i) => i !== index));
  };

  const handlePromoteGalleryImage = (index: number) => {
    const chosen = additionalImages[index];
    if (!chosen) return;
    const nextGallery = additionalImages.filter((_, i) => i !== index);
    if (hasPrimary && primaryImage) {
      nextGallery.push(primaryImage);
    }
    onChangePrimary(chosen, false);
    onChangeAdditional(nextGallery);
  };

  const filteredLibrary =
    libraryFilter === 'All'
      ? LIBRARY_IMAGE_OPTIONS
      : LIBRARY_IMAGE_OPTIONS.filter((opt) => opt.category === libraryFilter);

  return (
    <div className="space-y-3 p-3.5 rounded-2xl bg-[#050c1e] border border-[#1b3469]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold text-[#d4af37] uppercase text-[10px] tracking-wider flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5" />
          <span>{title}</span>
        </p>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowLibrary((v) => !v)}
            className="px-2.5 py-1 rounded-lg bg-[#142854] hover:bg-[#1b366f] text-[#f3e5ab] text-[10px] font-bold flex items-center gap-1 border border-[#2a4d96] cursor-pointer"
          >
            <FolderOpen className="w-3 h-3 text-[#d4af37]" />
            <span>{showLibrary ? 'Hide Photo Library' : 'Choose from Photo Library'}</span>
          </button>

          {hasPrimary && (
            <button
              type="button"
              onClick={() => {
                onChangePrimary('', true);
                setReplaceUrlInput('');
              }}
              className="px-2.5 py-1 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-200 text-[10px] font-bold flex items-center gap-1 border border-rose-500/50 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Remove Main Image</span>
            </button>
          )}
        </div>
      </div>

      {/* Primary Image Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="w-full sm:w-32 h-24 rounded-xl bg-[#08122c] border border-[#1b3469] overflow-hidden shrink-0 flex items-center justify-center relative">
          {hasPrimary ? (
            <img
              src={getCleanImageUrl(primaryImage, 'general')}
              alt="Primary preview"
              referrerPolicy="no-referrer"
              onError={(e) => handleImageFallback(e, 'general')}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center px-2 space-y-1">
              <ImageIcon className="w-5 h-5 text-slate-500 mx-auto" />
              <span className="text-[10px] text-rose-300 font-semibold block">
                {imageRemoved ? 'Image Removed' : 'No Photo Set'}
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <label className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{hasPrimary ? 'Replace / Upload File' : 'Upload New Photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePrimaryFileChange}
                className="hidden"
              />
            </label>

            {additionalImages.length > 0 && (
              <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-500/30 px-2 py-1 rounded">
                +{additionalImages.length} Gallery Photo{additionalImages.length > 1 ? 's' : ''}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <div className="relative flex-1">
              <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Paste image URL to replace (https://... or /images/...)"
                value={replaceUrlInput}
                onChange={(e) => setReplaceUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplyReplaceUrl();
                  }
                }}
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-[#08122c] border border-[#1b3469] text-white text-xs"
              />
            </div>
            <button
              type="button"
              onClick={handleApplyReplaceUrl}
              disabled={!replaceUrlInput.trim()}
              className="px-2.5 py-1.5 rounded-lg bg-[#d4af37] hover:brightness-110 disabled:opacity-40 text-slate-950 text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Replace</span>
            </button>
          </div>
        </div>
      </div>

      {/* Built-in Verified Photo Library Picker */}
      {showLibrary && (
        <div className="p-3 rounded-xl bg-[#08122c] border border-[#2a4d96] space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1 flex-wrap">
              {(
                [
                  'All',
                  'Makkah Haram',
                  'Madinah Nabawi',
                  'Hotel Exterior',
                  'Transport Fleet',
                  'Tours & Visas',
                ] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setLibraryFilter(cat)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold border cursor-pointer ${
                    libraryFilter === cat
                      ? 'bg-[#d4af37] text-slate-950 border-[#d4af37]'
                      : 'bg-[#050c1e] text-slate-300 border-[#1b3469] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowLibrary(false)}
              className="text-slate-400 hover:text-white p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-52 overflow-y-auto pr-1">
            {filteredLibrary.map((opt) => (
              <div
                key={opt.path}
                className="rounded-lg bg-[#050c1e] border border-[#1b3469] overflow-hidden flex flex-col"
              >
                <img
                  src={opt.path}
                  alt={opt.label}
                  className="w-full h-16 object-cover"
                />
                <div className="p-1.5 space-y-1">
                  <p className="text-[9px] text-slate-200 font-semibold truncate" title={opt.label}>
                    {opt.label}
                  </p>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onChangePrimary(opt.path, false);
                      }}
                      className="flex-1 py-0.5 rounded bg-blue-700 hover:bg-blue-600 text-white text-[9px] font-bold cursor-pointer"
                    >
                      Use Main
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!additionalImages.includes(opt.path)) {
                          onChangeAdditional([...additionalImages, opt.path]);
                        }
                      }}
                      className="px-1.5 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[9px] font-bold cursor-pointer"
                      title="Add to additional gallery images"
                    >
                      +Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Additional Images Gallery Manager */}
      <div className="pt-2.5 border-t border-[#152852] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
            Add New / Additional Gallery Images ({additionalImages.length})
          </span>
          <label className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer">
            <Plus className="w-3 h-3" />
            <span>Upload New Images</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleAddGalleryFiles}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex items-center gap-1.5">
          <input
            type="text"
            placeholder="Add extra image URL to gallery (https://... or /images/...)"
            value={galleryUrlInput}
            onChange={(e) => setGalleryUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddGalleryUrl();
              }
            }}
            className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#08122c] border border-[#1b3469] text-white text-xs"
          />
          <button
            type="button"
            onClick={handleAddGalleryUrl}
            disabled={!galleryUrlInput.trim()}
            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Image</span>
          </button>
        </div>

        {additionalImages.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-1">
            {additionalImages.map((imgUrl, idx) => (
              <div
                key={`${idx}-${imgUrl.slice(0, 24)}`}
                className="relative group rounded-lg overflow-hidden bg-[#08122c] border border-[#1b3469] h-16"
              >
                <img
                  src={getCleanImageUrl(imgUrl, 'general')}
                  alt={`Gallery ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  onError={(e) => handleImageFallback(e, 'general')}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                  <button
                    type="button"
                    onClick={() => handlePromoteGalleryImage(idx)}
                    className="p-1 rounded bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                    title="Set as Main Image"
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveGalleryAt(idx)}
                    className="p-1 rounded bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                    title="Remove Image"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
