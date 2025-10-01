import {
  useState,
  useRef,
  forwardRef,
  useImperativeHandle,
  useEffect,
} from "react";
import { uploadFile } from "@uploadcare/upload-client";

export interface AvatarUploadHandle {
  upload: () => Promise<string | null>;
}

interface AvatarUploadProps {
  currentAvatarUrl?: string;
}

export const AvatarUpload = forwardRef<AvatarUploadHandle, AvatarUploadProps>(
  ({ currentAvatarUrl }, ref) => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      if (currentAvatarUrl && !previewUrl) {
        setPreviewUrl(currentAvatarUrl);
      }
    }, [currentAvatarUrl]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file && file.type.startsWith("image/")) {
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
      } else {
        setSelectedFile(null);
        setPreviewUrl(null);
      }
    };

    const triggerFileInput = () => {
      fileInputRef.current?.click();
    };

    useImperativeHandle(ref, () => ({
      async upload() {
        if (!selectedFile) return null;
        try {
          const result = await uploadFile(selectedFile, {
            publicKey: import.meta.env.VITE_UPLOADCARE_PUBLIC_KEY || "",
            store: "auto",
          });
          return result.cdnUrl;
        } catch (error) {
          console.error("Uploadcare yükleme hatası:", error);
          return null;
        }
      },
    }));

    return (
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Avatar
        </label>
        <div className="flex items-center space-x-4">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Avatar Önizleme"
              className="w-16 h-16 rounded-full object-cover"
            />
          ) : (
            <div className="w-16 h-16 rounded-full text-center text-xs bg-gray-200 flex items-center justify-center">
              <span className="text-gray-500">Resim Yok</span>
            </div>
          )}
          <button
            type="button"
            onClick={triggerFileInput}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            {selectedFile || currentAvatarUrl ? "Resmi Değiştir" : "Resim Seç"}
          </button>
        </div>
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />
        {selectedFile && (
          <p className="text-sm text-gray-500 mt-2">
            Seçilen: {selectedFile.name}
          </p>
        )}
      </div>
    );
  }
);
