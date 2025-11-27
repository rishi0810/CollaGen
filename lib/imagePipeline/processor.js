/**
 * Image processing utilities
 */

/**
 * Create a thumbnail from an image blob
 * @param {Blob} blob - The image blob
 * @param {number} maxSize - Maximum dimension for thumbnail
 * @returns {Promise<{thumbnailUrl: string, width: number, height: number}>}
 */
export async function createThumbnail(blob, maxSize = 200) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      let { width, height } = img;
      const originalWidth = width;
      const originalHeight = height;
      
      // Scale down if needed
      if (width > height) {
        if (width > maxSize) {
          height = (height * maxSize) / width;
          width = maxSize;
        }
      } else {
        if (height > maxSize) {
          width = (width * maxSize) / height;
          height = maxSize;
        }
      }
      
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      
      const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.7);
      resolve({
        thumbnailUrl,
        width: originalWidth,
        height: originalHeight,
      });
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    
    img.src = url;
  });
}

/**
 * Load an image from a blob and return an ImageBitmap
 * @param {Blob} blob - The image blob
 * @returns {Promise<ImageBitmap>}
 */
export async function loadImageBitmap(blob) {
  return createImageBitmap(blob);
}

/**
 * Get image dimensions without fully decoding
 * @param {Blob} blob - The image blob
 * @returns {Promise<{width: number, height: number}>}
 */
export async function getImageDimensions(blob) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to get image dimensions'));
    };
    
    img.src = url;
  });
}

/**
 * Apply CSS filters (for preview, not export)
 * @param {Object[]} filters - Array of filter objects
 * @returns {string} CSS filter string
 */
export function getCSSFilters(filters) {
  if (!filters || filters.length === 0) return 'none';
  
  const cssFilters = [];
  
  for (const filter of filters) {
    if (!filter.enabled) continue;
    
    switch (filter.type) {
      case 'brightness':
        cssFilters.push(`brightness(${1 + (filter.params.value || 0) / 100})`);
        break;
      case 'contrast':
        cssFilters.push(`contrast(${1 + (filter.params.value || 0) / 100})`);
        break;
      case 'saturation':
        cssFilters.push(`saturate(${1 + (filter.params.value || 0) / 100})`);
        break;
      case 'hue':
        cssFilters.push(`hue-rotate(${filter.params.value || 0}deg)`);
        break;
      case 'sepia':
        cssFilters.push(`sepia(${(filter.params.intensity || 0) / 100})`);
        break;
      case 'curves':
        // Curves approximation using brightness/contrast
        const { shadows = 0, midtones = 0, highlights = 0 } = filter.params;
        // Shadows affect brightness, midtones affect gamma (approximated), highlights affect contrast
        const brightnessAdjust = 1 + (shadows + midtones * 0.5) / 200;
        const contrastAdjust = 1 + (highlights - shadows) / 200;
        if (brightnessAdjust !== 1) cssFilters.push(`brightness(${brightnessAdjust})`);
        if (contrastAdjust !== 1) cssFilters.push(`contrast(${contrastAdjust})`);
        break;
    }
  }
  
  return cssFilters.length > 0 ? cssFilters.join(' ') : 'none';
}

/**
 * Get overlay effects that can't be done with CSS filters
 * Returns objects describing vignette, grain, etc.
 * @param {Object[]} filters - Array of filter objects
 * @returns {Object} Overlay effect parameters
 */
export function getOverlayEffects(filters) {
  if (!filters || filters.length === 0) return {};
  
  const effects = {};
  
  for (const filter of filters) {
    if (!filter.enabled) continue;
    
    switch (filter.type) {
      case 'vignette':
        effects.vignette = {
          intensity: (filter.params.intensity || 0) / 100,
          radius: filter.params.radius || 0.5,
        };
        break;
      case 'grain':
        effects.grain = {
          intensity: (filter.params.intensity || 0) / 100,
        };
        break;
    }
  }
  
  return effects;
}

/**
 * Draw an image into a cell with transformations
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {ImageBitmap|HTMLImageElement} image - Image to draw
 * @param {Object} cell - Cell object with position, size, transform
 * @param {Object} options - Additional options
 */
export function drawImageInCell(ctx, image, cell, options = {}) {
  const { x, y, width, height, rotation = 0, mask, transform = {} } = cell;
  const { scale = 1, offsetX = 0, offsetY = 0, rotation: imgRotation = 0 } = transform;
  
  ctx.save();
  
  // Move to cell center
  ctx.translate(x + width / 2, y + height / 2);
  
  // Apply cell rotation
  if (rotation) {
    ctx.rotate((rotation * Math.PI) / 180);
  }
  
  // Create clipping mask
  if (mask) {
    ctx.beginPath();
    switch (mask.type) {
      case 'circle':
        const radius = Math.min(width, height) / 2;
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        break;
      case 'rounded':
        const r = mask.borderRadius || 0;
        ctx.roundRect(-width / 2, -height / 2, width, height, r);
        break;
      default:
        ctx.rect(-width / 2, -height / 2, width, height);
    }
    ctx.clip();
  }
  
  // Calculate image scaling to cover cell
  const imgAspect = image.width / image.height;
  const cellAspect = width / height;
  let drawWidth, drawHeight;
  
  if (imgAspect > cellAspect) {
    drawHeight = height * scale;
    drawWidth = drawHeight * imgAspect;
  } else {
    drawWidth = width * scale;
    drawHeight = drawWidth / imgAspect;
  }
  
  // Apply image rotation
  if (imgRotation) {
    ctx.rotate((imgRotation * Math.PI) / 180);
  }
  
  // Draw image centered with offset
  ctx.drawImage(
    image,
    -drawWidth / 2 + offsetX,
    -drawHeight / 2 + offsetY,
    drawWidth,
    drawHeight
  );
  
  ctx.restore();
}

/**
 * Draw background (solid or gradient)
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} width - Canvas width
 * @param {number} height - Canvas height
 * @param {Object} background - Background settings
 */
export function drawBackground(ctx, width, height, background) {
  if (!background) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    return;
  }
  
  if (background.type === 'solid') {
    ctx.fillStyle = background.color || '#ffffff';
    ctx.fillRect(0, 0, width, height);
  } else if (background.type === 'gradient' && background.gradient) {
    const { type, colors, angle = 0 } = background.gradient;
    let gradient;
    
    if (type === 'radial') {
      gradient = ctx.createRadialGradient(
        width / 2, height / 2, 0,
        width / 2, height / 2, Math.max(width, height) / 2
      );
    } else {
      // Linear gradient
      const rad = (angle * Math.PI) / 180;
      const x1 = width / 2 - Math.cos(rad) * width / 2;
      const y1 = height / 2 - Math.sin(rad) * height / 2;
      const x2 = width / 2 + Math.cos(rad) * width / 2;
      const y2 = height / 2 + Math.sin(rad) * height / 2;
      gradient = ctx.createLinearGradient(x1, y1, x2, y2);
    }
    
    colors.forEach((color, index) => {
      gradient.addColorStop(index / (colors.length - 1), color);
    });
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }
}
