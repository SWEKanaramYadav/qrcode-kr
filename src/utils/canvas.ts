import { QRStyle, LogoOptions } from '../types';

export const drawRoundedRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void => {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fill();
};

export const drawCircle = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
): void => {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fill();
};

export const createGradient = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  gradientStyle: NonNullable<QRStyle['gradient']>
): CanvasGradient => {
  let gradient: CanvasGradient;
  
  if (gradientStyle.type === 'linear') {
    const angle = (gradientStyle.direction || 0) * Math.PI / 180;
    const x1 = canvas.width / 2 - Math.cos(angle) * canvas.width / 2;
    const y1 = canvas.height / 2 - Math.sin(angle) * canvas.height / 2;
    const x2 = canvas.width / 2 + Math.cos(angle) * canvas.width / 2;
    const y2 = canvas.height / 2 + Math.sin(angle) * canvas.height / 2;
    gradient = ctx.createLinearGradient(x1, y1, x2, y2);
  } else {
    gradient = ctx.createRadialGradient(
      canvas.width / 2, canvas.height / 2, 0,
      canvas.width / 2, canvas.height / 2, canvas.width / 2
    );
  }
  
  gradientStyle.colors.forEach((color, index) => {
    gradient.addColorStop(index / (gradientStyle.colors.length - 1), color);
  });
  
  return gradient;
};

export const addLogoToCanvas = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  logoOptions: LogoOptions,
  size: number
): Promise<void> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      const logoWidth = logoOptions.width || size * 0.2;
      const logoHeight = logoOptions.height || logoWidth;
      const logoX = logoOptions.x ?? (canvas.width - logoWidth) / 2;
      const logoY = logoOptions.y ?? (canvas.height - logoHeight) / 2;

      // Draw logo background/border if specified
      if (logoOptions.border) {
        ctx.fillStyle = logoOptions.border.color;
        const borderWidth = logoOptions.border.width;
        drawRoundedRect(
          ctx,
          logoX - borderWidth,
          logoY - borderWidth,
          logoWidth + 2 * borderWidth,
          logoHeight + 2 * borderWidth,
          logoOptions.borderRadius || 0
        );
      }

      // Save context for clipping
      ctx.save();
      
      // Create clipping path if border radius is specified
      if (logoOptions.borderRadius) {
        drawRoundedRect(ctx, logoX, logoY, logoWidth, logoHeight, logoOptions.borderRadius);
        ctx.clip();
      }

      // Draw logo
      ctx.drawImage(img, logoX, logoY, logoWidth, logoHeight);
      
      // Restore context
      ctx.restore();
      
      resolve();
    };

    img.onerror = () => {
      reject(new Error('Failed to load logo image'));
    };

    img.src = logoOptions.src;
  });
};