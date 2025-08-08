import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { QRCodeKRProps } from '../types';
import { drawRoundedRect, drawCircle, createGradient, addLogoToCanvas } from '../utils/canvas';

export const QRCodeKR: React.FC<QRCodeKRProps> = ({
  value,
  size = 200,
  level = 'M',
  style = {},
  logo,
  className,
  onGenerated,
  onError
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    generateQRCode();
  }, [value, size, level, style, logo]);

  const generateQRCode = async (): Promise<void> => {
    if (!canvasRef.current || !value) return;

    setIsLoading(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      const error = new Error('Canvas context not available');
      onError?.(error);
      setIsLoading(false);
      return;
    }

    try {
      // Set canvas size
      canvas.width = size;
      canvas.height = size;

      // Generate QR code
      const qrOptions = {
        errorCorrectionLevel: level,
        type: 'image/png' as const,
        quality: 0.92,
        margin: 1,
        color: {
          dark: style.foregroundColor || '#000000',
          light: style.backgroundColor || '#FFFFFF'
        },
        width: size
      };

      // Generate base QR code
      await QRCode.toCanvas(canvas, value, qrOptions);

      // Apply custom styling
      if (style.dotStyle || style.cornerStyle || style.gradient) {
        await applyCustomStyling(ctx, canvas, value, qrOptions);
      }

      // Add logo if provided
      if (logo) {
        await addLogoToCanvas(ctx, canvas, logo, size);
      }

      // Call onGenerated callback
      const dataURL = canvas.toDataURL();
      onGenerated?.(dataURL);
      
    } catch (error) {
      onError?.(error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyCustomStyling = async (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    data: string,
    options: any
  ): Promise<void> => {
    // Get QR code modules for custom styling
    const qr = QRCode.create(data, { errorCorrectionLevel: options.errorCorrectionLevel });
    const moduleCount = qr.modules.size;
    const moduleSize = (canvas.width - 2 * options.margin * (canvas.width / 100)) / moduleCount;
    
    // Clear canvas for redrawing
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background
    if (style.gradient) {
      const gradient = createGradient(ctx, canvas, style.gradient);
      ctx.fillStyle = gradient;
    } else {
      ctx.fillStyle = style.backgroundColor || '#FFFFFF';
    }
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw modules with custom styling
    const margin = options.margin * (canvas.width / 100);
    
    for (let row = 0; row < moduleCount; row++) {
      for (let col = 0; col < moduleCount; col++) {
        if (qr.modules.get(row, col)) {
          const x = margin + col * moduleSize;
          const y = margin + row * moduleSize;
          
          ctx.fillStyle = style.foregroundColor || '#000000';
          
          switch (style.dotStyle) {
            case 'rounded':
              drawRoundedRect(ctx, x, y, moduleSize, moduleSize, moduleSize / 4);
              break;
            case 'dots':
              drawCircle(ctx, x + moduleSize / 2, y + moduleSize / 2, moduleSize / 2);
              break;
            default:
              ctx.fillRect(x, y, moduleSize, moduleSize);
          }
        }
      }
    }
  };

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        maxWidth: '100%',
        height: 'auto',
        opacity: isLoading ? 0.5 : 1,
        transition: 'opacity 0.3s ease'
      }}
    />
  );
};