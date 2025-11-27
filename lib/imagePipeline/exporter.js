/**
 * Export functionality for the collage
 */

import { drawBackground, drawImageInCell, loadImageBitmap } from './processor';
import { initWebGL, createTexture, renderWithFilters } from './shaders';

/**
 * Export the collage as an image blob
 * @param {Object} project - The collage project
 * @param {Object} options - Export options
 * @returns {Promise<Blob>}
 */
export async function exportCollage(project, options = {}) {
  const {
    format = 'png',
    quality = 0.92,
    scale = 1,
  } = options;
  
  const { canvasWidth, canvasHeight, cells, assets, background, globalFilters } = project;
  
  // Create canvas at target resolution
  const width = Math.round(canvasWidth * scale);
  const height = Math.round(canvasHeight * scale);
  
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  
  // Draw background
  drawBackground(ctx, width, height, background);
  
  // Sort cells by layer index
  const sortedCells = [...cells].sort((a, b) => a.layerIndex - b.layerIndex);
  
  // Draw each cell
  for (const cell of sortedCells) {
    try {
      // Handle text cells
      if (cell.type === 'text') {
        drawTextCell(ctx, {
          ...cell,
          x: cell.x * scale,
          y: cell.y * scale,
          width: cell.width * scale,
          height: cell.height * scale,
        }, scale);
        continue;
      }
      
      // Handle image cells
      if (!cell.imageAssetId) continue;
      
      const asset = assets.find(a => a.id === cell.imageAssetId);
      if (!asset?.blobRef) continue;
      
      // Load the image
      const imageBitmap = await loadImageBitmap(asset.blobRef);
      
      // Check if cell has filters
      const cellFilters = cell.filters || [];
      const hasFilters = cellFilters.length > 0 && cellFilters.some(f => f.enabled);
      
      if (hasFilters) {
        // Apply filters using WebGL
        const filteredImage = await applyFiltersToImage(imageBitmap, cellFilters);
        drawImageInCell(ctx, filteredImage, {
          ...cell,
          x: cell.x * scale,
          y: cell.y * scale,
          width: cell.width * scale,
          height: cell.height * scale,
        });
      } else {
        // Draw directly
        drawImageInCell(ctx, imageBitmap, {
          ...cell,
          x: cell.x * scale,
          y: cell.y * scale,
          width: cell.width * scale,
          height: cell.height * scale,
        });
      }
    } catch (error) {
      console.error('Error drawing cell:', error);
    }
  }
  
  // Apply global filters if any
  if (globalFilters.length > 0 && globalFilters.some(f => f.enabled)) {
    const imageData = ctx.getImageData(0, 0, width, height);
    const filteredCanvas = await applyFiltersToCanvas(canvas, globalFilters);
    ctx.drawImage(filteredCanvas, 0, 0);
  }
  
  // Convert to blob
  const mimeType = getMimeType(format);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to create blob'));
        }
      },
      mimeType,
      format === 'jpeg' ? quality : undefined
    );
  });
}

/**
 * Draw a text cell on the canvas
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Object} cell - Cell object with text properties
 * @param {number} scale - Export scale factor
 */
function drawTextCell(ctx, cell, scale) {
  const text = cell.text || {};
  const x = cell.x;
  const y = cell.y;
  const width = cell.width;
  const height = cell.height;
  
  ctx.save();
  
  // Apply rotation if any
  if (cell.rotation) {
    const centerX = x + width / 2;
    const centerY = y + height / 2;
    ctx.translate(centerX, centerY);
    ctx.rotate((cell.rotation * Math.PI) / 180);
    ctx.translate(-centerX, -centerY);
  }
  
  // Apply border radius clipping
  const borderRadius = cell.mask?.borderRadius || 0;
  if (borderRadius > 0) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, borderRadius * scale);
    ctx.clip();
  }
  
  // Draw background
  if (text.backgroundColor && text.backgroundColor !== 'transparent') {
    ctx.fillStyle = text.backgroundColor;
    ctx.fillRect(x, y, width, height);
  }
  
  // Set up text properties
  const fontSize = (text.fontSize || 24) * scale;
  const fontWeight = text.fontWeight || 'normal';
  const fontStyle = text.fontStyle || 'normal';
  const fontFamily = text.fontFamily || 'Inter, sans-serif';
  
  ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;
  ctx.fillStyle = text.textColor || '#000000';
  ctx.textAlign = text.textAlign || 'center';
  ctx.textBaseline = 'middle';
  
  // Draw text with word wrapping
  const content = text.content || '';
  const padding = 8 * scale;
  const maxWidth = width - padding * 2;
  const lineHeight = fontSize * 1.4;
  
  // Split into lines and wrap
  const words = content.split(' ');
  const lines = [];
  let currentLine = '';
  
  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const metrics = ctx.measureText(testLine);
    
    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  
  // Calculate starting Y position to center text vertically
  const totalTextHeight = lines.length * lineHeight;
  let textY = y + (height - totalTextHeight) / 2 + lineHeight / 2;
  
  // Calculate X position based on alignment
  let textX;
  if (text.textAlign === 'left') {
    textX = x + padding;
  } else if (text.textAlign === 'right') {
    textX = x + width - padding;
  } else {
    textX = x + width / 2;
  }
  
  // Draw each line
  for (const line of lines) {
    ctx.fillText(line, textX, textY);
    textY += lineHeight;
  }
  
  ctx.restore();
}

/**
 * Apply filters to an image using WebGL
 * @param {ImageBitmap} image - The image to filter
 * @param {Object[]} filters - Array of filter objects
 * @returns {Promise<HTMLCanvasElement>}
 */
async function applyFiltersToImage(image, filters) {
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  
  const webglContext = initWebGL(canvas);
  if (!webglContext) {
    // Fallback: return original image as canvas
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    return canvas;
  }
  
  const { gl } = webglContext;
  gl.viewport(0, 0, canvas.width, canvas.height);
  
  const texture = createTexture(gl, image);
  renderWithFilters(webglContext, texture, filters);
  
  return canvas;
}

/**
 * Apply filters to a canvas using WebGL
 * @param {HTMLCanvasElement} sourceCanvas - The source canvas
 * @param {Object[]} filters - Array of filter objects
 * @returns {Promise<HTMLCanvasElement>}
 */
async function applyFiltersToCanvas(sourceCanvas, filters) {
  const canvas = document.createElement('canvas');
  canvas.width = sourceCanvas.width;
  canvas.height = sourceCanvas.height;
  
  const webglContext = initWebGL(canvas);
  if (!webglContext) {
    // Fallback: return original canvas
    const ctx = canvas.getContext('2d');
    ctx.drawImage(sourceCanvas, 0, 0);
    return canvas;
  }
  
  const { gl } = webglContext;
  gl.viewport(0, 0, canvas.width, canvas.height);
  
  const texture = createTexture(gl, sourceCanvas);
  renderWithFilters(webglContext, texture, filters);
  
  return canvas;
}

/**
 * Get MIME type for export format
 * @param {string} format - Export format ID
 * @returns {string}
 */
function getMimeType(format) {
  switch (format) {
    case 'jpeg':
      return 'image/jpeg';
    case 'webp':
      return 'image/webp';
    case 'png':
    default:
      return 'image/png';
  }
}

/**
 * Download a blob as a file
 * @param {Blob} blob - The blob to download
 * @param {string} filename - The filename
 */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Get file extension for format
 * @param {string} format - Export format ID
 * @returns {string}
 */
export function getFileExtension(format) {
  switch (format) {
    case 'jpeg':
      return '.jpg';
    case 'webp':
      return '.webp';
    case 'png':
    default:
      return '.png';
  }
}
