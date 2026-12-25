import { useState, useRef, useEffect, useCallback } from "react";
import ReactCrop, { type PixelCrop, type PercentCrop, convertToPixelCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { Crop, X, CheckCircle } from "lucide-react";
import { Button } from "./button";

/* ---------- helpers ---------- */

/**
 * Crop an image using a canvas, given pixel-based crop coordinates.
 */
const getCroppedImg = async (
  imageSrc: string,
  pixelCrop: PixelCrop
): Promise<{ file: File; preview: string } | null> => {
  const image = new Image();
  image.src = imageSrc;
  await new Promise<void>((resolve) => {
    image.onload = () => resolve();
  });

  const canvas = document.createElement("canvas");
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve(null);
          return;
        }
        const file = new File([blob], "cropped-image.jpg", {
          type: "image/jpeg",
        });
        resolve({ file, preview: URL.createObjectURL(blob) });
      },
      "image/jpeg",
      0.9
    );
  });
};

/* ---------- types ---------- */

export interface CropResult {
  file: File;
  preview: string;
}

interface ImageCropModalProps {
  open: boolean;
  imageSrc: string | null;
  aspect?: number;
  onCancel: () => void;
  onCropComplete: (result: CropResult) => void;
}

/* ---------- component ---------- */

const ImageCropModal: React.FC<ImageCropModalProps> = ({
  open,
  imageSrc,
  onCancel,
  onCropComplete,
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [crop, setCrop] = useState<PixelCrop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [isProcessing, setIsProcessing] = useState(false);

  /** Compute initial centered crop when image loads */
  const onImageLoad = useCallback(() => {
    const img = imgRef.current;
    if (!img) return;

    const { naturalWidth, naturalHeight } = img;

    const initialCrop: PercentCrop = {
      unit: "%",
      x: 10,
      y: 10,
      width: 80,
      height: 80,
    };

    const pixelCrop = convertToPixelCrop(
      initialCrop,
      naturalWidth,
      naturalHeight
    );
    setCrop(pixelCrop);
    setCompletedCrop(pixelCrop);
  }, []);

  /** Reset state when modal opens with a new image */
  useEffect(() => {
    if (open && imageSrc) {
      setCrop(undefined);
      setCompletedCrop(undefined);
    }
  }, [open, imageSrc]);

  const handleCropChange = useCallback((c: PixelCrop) => {
    setCrop(c);
  }, []);

  const handleCropComplete = useCallback((c: PixelCrop) => {
    setCompletedCrop(c);
  }, []);

  const handleConfirm = async () => {
    if (!imageSrc || !completedCrop) return;
    setIsProcessing(true);
    try {
      const result = await getCroppedImg(imageSrc, completedCrop);
      if (result) {
        onCropComplete(result);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  if (!open || !imageSrc) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      {/* Backdrop — pointer-events-none so Cropper receives all input */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.6)",
          backdropFilter: "blur(4px)",
          pointerEvents: "none",
        }}
      />

      {/* Modal card — no overflow:hidden so Cropper's touch area is unclipped */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 480,
          background: "#fff",
          borderRadius: 32,
          boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          animation: "crop-modal-in 0.3s ease-out",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "#00AAFF",
            padding: "20px 24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            color: "#fff",
          }}
        >
          <h3
            style={{
              fontSize: 18,
              fontWeight: 900,
              display: "flex",
              alignItems: "center",
              gap: 8,
              margin: 0,
            }}
          >
            <Crop size={20} /> Crop Image
          </h3>
          <button
            onClick={onCancel}
            style={{
              background: "rgba(255,255,255,0.2)",
              border: "none",
              padding: 8,
              borderRadius: "50%",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Cropper area — react-image-crop with free-form handles */}
        <div
          ref={containerRef}
          style={{
            position: "relative",
            width: "100%",
            background: "#1a1a2e",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: 360,
            touchAction: "none",
            userSelect: "none",
            overflow: "hidden",
          }}
        >
          <ReactCrop
            crop={crop}
            onChange={handleCropChange}
            onComplete={handleCropComplete}
            ruleOfThirds
            minWidth={40}
            minHeight={40}
            style={{ maxWidth: "100%", maxHeight: 400 }}
          >
            <img
              ref={imgRef}
              src={imageSrc}
              onLoad={onImageLoad}
              style={{
                display: "block",
                maxWidth: "100%",
                maxHeight: 400,
              }}
            />
          </ReactCrop>
        </div>

        {/* Footer */}
        <div style={{ padding: 24 }}>
          <p
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "#9ca3af",
              textAlign: "center",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              marginBottom: 16,
              marginTop: 0,
            }}
          >
            Drag to reposition. Use handles to resize crop area.
          </p>
          <div style={{ display: "flex", gap: 12 }}>
            <Button
              onClick={onCancel}
              variant="outline"
              className="flex-1 h-12 rounded-xl font-bold border-gray-200 text-gray-500"
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              className="flex-1 h-12 rounded-xl bg-[#00AAFF] hover:bg-[#0099EE] text-white font-black border-none gap-2"
              disabled={isProcessing}
            >
              {isProcessing ? (
                "Processing..."
              ) : (
                <>
                  <CheckCircle size={18} /> Apply Crop
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Keyframe for entrance animation */}
      <style>{`
        @keyframes crop-modal-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default ImageCropModal;
