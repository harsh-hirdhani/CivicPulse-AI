
"use client";

import { useEffect, useState } from "react";

type ImageUploadProps = {
  files: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
};

const MAX_FILES = 3;
const MAX_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function ImageUpload({
  files,
  onChange,
  disabled = false,
}: ImageUploadProps) {
  const [error, setError] = useState("");

  const [previews, setPreviews] = useState<
    { name: string; url: string }[]
  >([]);

  useEffect(() => {
    const urls = files.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));

    setPreviews(urls);

    return () => {
      urls.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [files]);

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    setError("");

    const selectedFiles = Array.from(
      event.target.files || []
    );

    if (files.length + selectedFiles.length > MAX_FILES) {
      setError("You can upload a maximum of 3 images.");
      event.target.value = "";
      return;
    }

    for (const file of selectedFiles) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(
          "Only JPEG, PNG and WebP images are allowed."
        );
        event.target.value = "";
        return;
      }

      if (file.size > MAX_SIZE) {
        setError(
          `${file.name} exceeds the 5 MB file size limit.`
        );
        event.target.value = "";
        return;
      }
    }

    onChange([...files, ...selectedFiles]);

    event.target.value = "";
  }

  function removeImage(index: number) {
    onChange(
      files.filter((_, fileIndex) => fileIndex !== index)
    );

    setError("");
  }

  return (
    <div className="rounded-2xl border border-slate-200 p-5">
      <h2 className="text-lg font-bold text-slate-900">
        Complaint Photographs
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-600">
        Upload photographs showing the civic issue.
        Clear photographs help our team investigate the complaint.
      </p>

      <div className="mt-4">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-300 bg-blue-50 px-5 py-8 text-center transition hover:bg-blue-100">
          <span className="text-3xl">📷</span>

          <span className="mt-3 font-bold text-blue-900">
            Choose Complaint Images
          </span>

          <span className="mt-1 text-xs text-blue-700">
            JPEG, PNG or WebP · Maximum 5 MB each · Up to 3 images
          </span>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={disabled || files.length >= MAX_FILES}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      {error && (
        <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {previews.length > 0 && (
        <div className="mt-5">
          <p className="mb-3 text-sm font-semibold text-slate-700">
            Selected Images ({files.length}/{MAX_FILES})
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {previews.map((preview, index) => (
              <div
                key={`${preview.name}-${index}`}
                className="overflow-hidden rounded-xl border border-slate-200"
              >
                <img
                  src={preview.url}
                  alt={`Complaint photograph ${index + 1}`}
                  className="h-36 w-full object-cover"
                />

                <div className="p-3">
                  <p className="truncate text-xs text-slate-600">
                    {preview.name}
                  </p>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => removeImage(index)}
                    className="mt-2 text-xs font-bold text-red-600 hover:text-red-800 disabled:opacity-50"
                  >
                    Remove Image
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
