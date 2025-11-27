/**
 * @typedef {Object} ImageAsset
 * @property {string} id - Unique identifier
 * @property {string} filename - Original filename
 * @property {Blob} blobRef - Reference to the original image blob
 * @property {number} width - Image width in pixels
 * @property {number} height - Image height in pixels
 * @property {number} [orientation] - EXIF orientation
 * @property {Object} [metadata] - Additional metadata
 * @property {string} [thumbnailUrl] - Data URL for thumbnail preview
 */

/**
 * @typedef {Object} CellTransform
 * @property {number} [scale] - Scale factor
 * @property {number} [offsetX] - X offset within cell
 * @property {number} [offsetY] - Y offset within cell
 * @property {number} [rotation] - Rotation in degrees
 */

/**
 * @typedef {Object} CellMask
 * @property {'rectangle' | 'rounded' | 'circle'} type - Mask type
 * @property {number} [borderRadius] - Border radius for rounded mask
 * @property {number} [feather] - Feather amount
 */

/**
 * @typedef {Object} Cell
 * @property {string} id - Unique identifier
 * @property {number} x - X position (percentage or pixels)
 * @property {number} y - Y position (percentage or pixels)
 * @property {number} width - Width (percentage or pixels)
 * @property {number} height - Height (percentage or pixels)
 * @property {number} rotation - Rotation in degrees
 * @property {CellMask} [mask] - Cell mask settings
 * @property {number} layerIndex - Z-index for layering
 * @property {string} [imageAssetId] - Reference to ImageAsset
 * @property {CellTransform} [transform] - Image transform within cell
 * @property {FilterOp[]} [filters] - Cell-specific filters
 */

/**
 * @typedef {Object} FilterOp
 * @property {string} id - Unique identifier
 * @property {FilterType} type - Filter type
 * @property {Object} params - Filter parameters
 * @property {boolean} [enabled] - Whether filter is enabled
 */

/**
 * @typedef {'brightness' | 'contrast' | 'saturation' | 'hue' | 'sepia' | 'grain' | 'vignette' | 'sharpen' | 'curves'} FilterType
 */

/**
 * @typedef {Object} Background
 * @property {'solid' | 'gradient'} type - Background type
 * @property {string} [color] - Solid color
 * @property {Object} [gradient] - Gradient settings
 */

/**
 * @typedef {Object} HistoryEntry
 * @property {string} id - Unique identifier
 * @property {string} action - Action description
 * @property {Object} state - State snapshot
 * @property {number} timestamp - When the action occurred
 */

/**
 * @typedef {Object} CollageProject
 * @property {string} id - Unique identifier
 * @property {string} [name] - Project name
 * @property {number} canvasWidth - Canvas width in pixels
 * @property {number} canvasHeight - Canvas height in pixels
 * @property {Background} background - Canvas background
 * @property {Cell[]} cells - All cells in the collage
 * @property {FilterOp[]} globalFilters - Filters applied to entire collage
 * @property {ImageAsset[]} assets - All uploaded images
 * @property {number} gutter - Gap between cells in pixels
 * @property {number} [createdAt] - Creation timestamp
 * @property {number} [updatedAt] - Last update timestamp
 */

/**
 * @typedef {Object} GridTemplate
 * @property {string} id - Template identifier
 * @property {string} name - Template name
 * @property {number} rows - Number of rows
 * @property {number} cols - Number of columns
 * @property {Object[]} [cells] - Predefined cell positions
 * @property {string} [preview] - Preview image URL
 */

/**
 * Default filter parameters
 */
export const DEFAULT_FILTER_PARAMS = {
  brightness: { value: 0 }, // -100 to 100
  contrast: { value: 0 }, // -100 to 100
  saturation: { value: 0 }, // -100 to 100
  hue: { value: 0 }, // -180 to 180
  sepia: { intensity: 0 }, // 0 to 100
  grain: { intensity: 0, size: 1 }, // 0 to 100
  vignette: { intensity: 0, radius: 0.5 }, // 0 to 100
  sharpen: { amount: 0 }, // 0 to 100
  curves: { shadows: 0, midtones: 0, highlights: 0 }, // -100 to 100
};

/**
 * Available grid templates
 */
export const GRID_TEMPLATES = [
  { id: 'single', name: 'Single', rows: 1, cols: 1 },
  { id: '2x1', name: '2 Horizontal', rows: 1, cols: 2 },
  { id: '1x2', name: '2 Vertical', rows: 2, cols: 1 },
  { id: '2x2', name: '2×2 Grid', rows: 2, cols: 2 },
  { id: '3x1', name: '3 Horizontal', rows: 1, cols: 3 },
  { id: '1x3', name: '3 Vertical', rows: 3, cols: 1 },
  { id: '3x2', name: '3×2 Grid', rows: 2, cols: 3 },
  { id: '2x3', name: '2×3 Grid', rows: 3, cols: 2 },
  { id: '3x3', name: '3×3 Grid', rows: 3, cols: 3 },
  { id: '4x4', name: '4×4 Grid', rows: 4, cols: 4 },
];

/**
 * Export format options
 */
export const EXPORT_FORMATS = [
  { id: 'png', name: 'PNG (Lossless)', mimeType: 'image/png', extension: '.png' },
  { id: 'webp', name: 'WebP (Lossless)', mimeType: 'image/webp', extension: '.webp' },
  { id: 'jpeg', name: 'JPEG', mimeType: 'image/jpeg', extension: '.jpg', hasQuality: true },
];

/**
 * Aspect ratio presets
 */
export const ASPECT_RATIOS = [
  { id: 'free', name: 'Free', ratio: null },
  { id: '1:1', name: 'Square (1:1)', ratio: 1 },
  { id: '4:3', name: '4:3', ratio: 4 / 3 },
  { id: '3:2', name: '3:2', ratio: 3 / 2 },
  { id: '16:9', name: '16:9', ratio: 16 / 9 },
  { id: '9:16', name: '9:16 (Story)', ratio: 9 / 16 },
  { id: '3:4', name: '3:4 (Portrait)', ratio: 3 / 4 },
];
