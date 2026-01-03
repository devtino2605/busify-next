"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { X, Upload, Image as ImageIcon } from "lucide-react";
import Image from "next/image";

interface ImageUploadProps {
  maxImages?: number;
  onImagesChange: (files: File[]) => void;
  existingImages?: string[];
}

export default function ImageUpload({
  maxImages = 5,
  onImagesChange,
  existingImages = [],
}: ImageUploadProps) {
  const [previews, setPreviews] = useState<string[]>(existingImages);
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);

    // Filter only image files
    const imageFiles = selectedFiles.filter((file) =>
      file.type.startsWith("image/")
    );

    if (imageFiles.length === 0) {
      alert("Vui lòng chọn file hình ảnh (jpg, png, gif, webp)");
      return;
    }

    // Check total count
    const totalFiles = files.length + imageFiles.length;
    if (totalFiles > maxImages) {
      alert(`Chỉ được upload tối đa ${maxImages} ảnh`);
      return;
    }

    // Check file size (max 5MB per image)
    const oversizedFiles = imageFiles.filter(
      (file) => file.size > 5 * 1024 * 1024
    );
    if (oversizedFiles.length > 0) {
      alert("Kích thước ảnh không được vượt quá 5MB");
      return;
    }

    // Create previews
    const newPreviews: string[] = [];
    imageFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result as string);
        if (newPreviews.length === imageFiles.length) {
          setPreviews([...previews, ...newPreviews]);
        }
      };
      reader.readAsDataURL(file);
    });

    const updatedFiles = [...files, ...imageFiles];
    setFiles(updatedFiles);
    onImagesChange(updatedFiles);
  };

  const handleRemoveImage = (index: number) => {
    const newPreviews = previews.filter((_, i) => i !== index);
    const newFiles = files.filter((_, i) => i !== index);

    setPreviews(newPreviews);
    setFiles(newFiles);
    onImagesChange(newFiles);
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={handleButtonClick}
          disabled={files.length >= maxImages}
        >
          <Upload className="w-4 h-4 mr-2" />
          Chọn ảnh ({files.length}/{maxImages})
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />
        <span className="text-xs text-muted-foreground">
          Tối đa {maxImages} ảnh, mỗi ảnh &lt; 5MB
        </span>
      </div>

      {/* Preview grid */}
      {previews.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {previews.map((preview, index) => (
            <div
              key={index}
              className="relative group aspect-square rounded-lg border overflow-hidden bg-muted"
            >
              <Image
                src={preview}
                alt={`Preview ${index + 1}`}
                fill
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemoveImage(index)}
                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Xóa ảnh"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 text-center">
                {files[index]?.name.substring(0, 15)}...
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {previews.length === 0 && (
        <div
          onClick={handleButtonClick}
          className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
        >
          <ImageIcon className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground mb-1">
            Nhấn để chọn ảnh kiện hàng
          </p>
          <p className="text-xs text-muted-foreground">
            Hỗ trợ JPG, PNG, GIF, WEBP
          </p>
        </div>
      )}
    </div>
  );
}
