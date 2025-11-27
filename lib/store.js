import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { DEFAULT_FILTER_PARAMS } from './types';

/**
 * Create a new empty project
 */
const createEmptyProject = () => ({
  id: uuidv4(),
  name: 'Untitled Collage',
  canvasWidth: 1920,
  canvasHeight: 1080,
  background: { type: 'solid', color: '#ffffff' },
  cells: [],
  globalFilters: [],
  assets: [],
  gutter: 10,
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

/**
 * Main collage store using Zustand
 */
export const useCollageStore = create((set, get) => ({
  // Current project state
  project: createEmptyProject(),
  
  // Selected cell ID
  selectedCellId: null,
  
  // Selected asset ID
  selectedAssetId: null,
  
  // History for undo/redo
  history: [],
  historyIndex: -1,
  maxHistorySize: 50,
  
  // UI state
  isExportDialogOpen: false,
  isFiltersPanelOpen: true,
  isAssetsPanelOpen: true,
  previewMode: false,
  
  // Zoom and pan
  zoom: 1,
  panX: 0,
  panY: 0,
  
  // ===================
  // Project actions
  // ===================
  
  newProject: () => {
    const newProject = createEmptyProject();
    set({ 
      project: newProject, 
      selectedCellId: null,
      selectedAssetId: null,
      history: [],
      historyIndex: -1,
    });
  },
  
  updateProject: (updates) => {
    set((state) => ({
      project: {
        ...state.project,
        ...updates,
        updatedAt: Date.now(),
      },
    }));
    get().saveToHistory('Update project');
  },
  
  setCanvasSize: (width, height) => {
    set((state) => ({
      project: {
        ...state.project,
        canvasWidth: width,
        canvasHeight: height,
        updatedAt: Date.now(),
      },
    }));
    get().saveToHistory('Resize canvas');
  },
  
  setBackground: (background) => {
    set((state) => ({
      project: {
        ...state.project,
        background,
        updatedAt: Date.now(),
      },
    }));
    get().saveToHistory('Change background');
  },
  
  setGutter: (gutter) => {
    set((state) => ({
      project: {
        ...state.project,
        gutter,
        updatedAt: Date.now(),
      },
    }));
    get().saveToHistory('Change gutter');
  },
  
  // ===================
  // Asset actions
  // ===================
  
  addAsset: (asset) => {
    set((state) => ({
      project: {
        ...state.project,
        assets: [...state.project.assets, { ...asset, id: asset.id || uuidv4() }],
        updatedAt: Date.now(),
      },
    }));
  },
  
  removeAsset: (assetId) => {
    set((state) => ({
      project: {
        ...state.project,
        assets: state.project.assets.filter((a) => a.id !== assetId),
        cells: state.project.cells.map((c) => 
          c.imageAssetId === assetId ? { ...c, imageAssetId: null } : c
        ),
        updatedAt: Date.now(),
      },
      selectedAssetId: state.selectedAssetId === assetId ? null : state.selectedAssetId,
    }));
    get().saveToHistory('Remove image');
  },
  
  selectAsset: (assetId) => {
    set({ selectedAssetId: assetId });
  },
  
  // ===================
  // Cell actions
  // ===================
  
  addCell: (cell) => {
    const newCell = {
      id: uuidv4(),
      x: 0,
      y: 0,
      width: 100,
      height: 100,
      rotation: 0,
      layerIndex: get().project.cells.length,
      mask: { type: 'rectangle', borderRadius: 0 },
      transform: { scale: 1, offsetX: 0, offsetY: 0, rotation: 0 },
      filters: [],
      type: 'image', // 'image' or 'text'
      ...cell,
    };
    set((state) => ({
      project: {
        ...state.project,
        cells: [...state.project.cells, newCell],
        updatedAt: Date.now(),
      },
      selectedCellId: newCell.id,
    }));
    get().saveToHistory('Add cell');
    return newCell.id;
  },
  
  addTextCell: (textOptions = {}) => {
    const newCell = {
      id: uuidv4(),
      x: 50,
      y: 50,
      width: 200,
      height: 60,
      rotation: 0,
      layerIndex: get().project.cells.length,
      type: 'text',
      text: {
        content: textOptions.content || 'Double-click to edit',
        fontFamily: textOptions.fontFamily || 'Inter, sans-serif',
        fontSize: textOptions.fontSize || 24,
        fontWeight: textOptions.fontWeight || 'normal',
        fontStyle: textOptions.fontStyle || 'normal',
        color: textOptions.color || '#000000',
        align: textOptions.align || 'center',
        verticalAlign: textOptions.verticalAlign || 'middle',
        lineHeight: textOptions.lineHeight || 1.4,
        letterSpacing: textOptions.letterSpacing || 0,
      },
      filters: [],
    };
    set((state) => ({
      project: {
        ...state.project,
        cells: [...state.project.cells, newCell],
        updatedAt: Date.now(),
      },
      selectedCellId: newCell.id,
    }));
    get().saveToHistory('Add text');
    return newCell.id;
  },
  
  updateCell: (cellId, updates) => {
    set((state) => ({
      project: {
        ...state.project,
        cells: state.project.cells.map((c) => 
          c.id === cellId ? { ...c, ...updates } : c
        ),
        updatedAt: Date.now(),
      },
    }));
  },
  
  removeCell: (cellId) => {
    set((state) => ({
      project: {
        ...state.project,
        cells: state.project.cells.filter((c) => c.id !== cellId),
        updatedAt: Date.now(),
      },
      selectedCellId: state.selectedCellId === cellId ? null : state.selectedCellId,
    }));
    get().saveToHistory('Remove cell');
  },
  
  selectCell: (cellId) => {
    set({ selectedCellId: cellId });
  },
  
  deselectCell: () => {
    set({ selectedCellId: null });
  },
  
  assignImageToCell: (cellId, assetId) => {
    set((state) => ({
      project: {
        ...state.project,
        cells: state.project.cells.map((c) =>
          c.id === cellId ? { ...c, imageAssetId: assetId } : c
        ),
        updatedAt: Date.now(),
      },
    }));
    get().saveToHistory('Assign image to cell');
  },
  
  moveCell: (cellId, x, y) => {
    get().updateCell(cellId, { x, y });
  },
  
  resizeCell: (cellId, width, height) => {
    get().updateCell(cellId, { width, height });
  },
  
  bringForward: (cellId) => {
    const { cells } = get().project;
    const cell = cells.find((c) => c.id === cellId);
    if (!cell) return;
    
    const maxLayer = Math.max(...cells.map((c) => c.layerIndex));
    if (cell.layerIndex < maxLayer) {
      set((state) => ({
        project: {
          ...state.project,
          cells: state.project.cells.map((c) => {
            if (c.id === cellId) return { ...c, layerIndex: c.layerIndex + 1 };
            if (c.layerIndex === cell.layerIndex + 1) return { ...c, layerIndex: c.layerIndex - 1 };
            return c;
          }),
          updatedAt: Date.now(),
        },
      }));
      get().saveToHistory('Bring forward');
    }
  },
  
  sendBackward: (cellId) => {
    const { cells } = get().project;
    const cell = cells.find((c) => c.id === cellId);
    if (!cell || cell.layerIndex === 0) return;
    
    set((state) => ({
      project: {
        ...state.project,
        cells: state.project.cells.map((c) => {
          if (c.id === cellId) return { ...c, layerIndex: c.layerIndex - 1 };
          if (c.layerIndex === cell.layerIndex - 1) return { ...c, layerIndex: c.layerIndex + 1 };
          return c;
        }),
        updatedAt: Date.now(),
      },
    }));
    get().saveToHistory('Send backward');
  },
  
  bringToFront: (cellId) => {
    const { cells } = get().project;
    const cell = cells.find((c) => c.id === cellId);
    if (!cell) return;
    
    const maxLayer = Math.max(...cells.map((c) => c.layerIndex));
    if (cell.layerIndex === maxLayer) return;
    
    set((state) => ({
      project: {
        ...state.project,
        cells: state.project.cells.map((c) => {
          if (c.id === cellId) return { ...c, layerIndex: maxLayer };
          if (c.layerIndex > cell.layerIndex) return { ...c, layerIndex: c.layerIndex - 1 };
          return c;
        }),
        updatedAt: Date.now(),
      },
    }));
    get().saveToHistory('Bring to front');
  },
  
  sendToBack: (cellId) => {
    const { cells } = get().project;
    const cell = cells.find((c) => c.id === cellId);
    if (!cell || cell.layerIndex === 0) return;
    
    set((state) => ({
      project: {
        ...state.project,
        cells: state.project.cells.map((c) => {
          if (c.id === cellId) return { ...c, layerIndex: 0 };
          if (c.layerIndex < cell.layerIndex) return { ...c, layerIndex: c.layerIndex + 1 };
          return c;
        }),
        updatedAt: Date.now(),
      },
    }));
    get().saveToHistory('Send to back');
  },
  
  // ===================
  // Grid template actions
  // ===================
  
  applyGridTemplate: (template) => {
    const { canvasWidth, canvasHeight, gutter } = get().project;
    const cells = [];
    
    const cellWidth = (canvasWidth - gutter * (template.cols + 1)) / template.cols;
    const cellHeight = (canvasHeight - gutter * (template.rows + 1)) / template.rows;
    
    for (let row = 0; row < template.rows; row++) {
      for (let col = 0; col < template.cols; col++) {
        cells.push({
          id: uuidv4(),
          x: gutter + col * (cellWidth + gutter),
          y: gutter + row * (cellHeight + gutter),
          width: cellWidth,
          height: cellHeight,
          rotation: 0,
          layerIndex: row * template.cols + col,
          mask: { type: 'rectangle', borderRadius: 0 },
          transform: { scale: 1, offsetX: 0, offsetY: 0, rotation: 0 },
          filters: [],
        });
      }
    }
    
    set((state) => ({
      project: {
        ...state.project,
        cells,
        updatedAt: Date.now(),
      },
      selectedCellId: null,
    }));
    get().saveToHistory(`Apply ${template.name} template`);
  },
  
  // ===================
  // Filter actions
  // ===================
  
  addGlobalFilter: (filterType) => {
    const newFilter = {
      id: uuidv4(),
      type: filterType,
      params: { ...DEFAULT_FILTER_PARAMS[filterType] },
      enabled: true,
    };
    set((state) => ({
      project: {
        ...state.project,
        globalFilters: [...state.project.globalFilters, newFilter],
        updatedAt: Date.now(),
      },
    }));
    get().saveToHistory(`Add ${filterType} filter`);
    return newFilter.id;
  },
  
  updateGlobalFilter: (filterId, updates) => {
    set((state) => ({
      project: {
        ...state.project,
        globalFilters: state.project.globalFilters.map((f) =>
          f.id === filterId ? { ...f, ...updates } : f
        ),
        updatedAt: Date.now(),
      },
    }));
  },
  
  removeGlobalFilter: (filterId) => {
    set((state) => ({
      project: {
        ...state.project,
        globalFilters: state.project.globalFilters.filter((f) => f.id !== filterId),
        updatedAt: Date.now(),
      },
    }));
    get().saveToHistory('Remove filter');
  },
  
  toggleGlobalFilter: (filterId) => {
    set((state) => ({
      project: {
        ...state.project,
        globalFilters: state.project.globalFilters.map((f) =>
          f.id === filterId ? { ...f, enabled: !f.enabled } : f
        ),
        updatedAt: Date.now(),
      },
    }));
  },
  
  reorderGlobalFilters: (fromIndex, toIndex) => {
    set((state) => {
      const filters = [...state.project.globalFilters];
      const [removed] = filters.splice(fromIndex, 1);
      filters.splice(toIndex, 0, removed);
      return {
        project: {
          ...state.project,
          globalFilters: filters,
          updatedAt: Date.now(),
        },
      };
    });
    get().saveToHistory('Reorder filters');
  },
  
  addCellFilter: (cellId, filterType) => {
    const newFilter = {
      id: uuidv4(),
      type: filterType,
      params: { ...DEFAULT_FILTER_PARAMS[filterType] },
      enabled: true,
    };
    set((state) => ({
      project: {
        ...state.project,
        cells: state.project.cells.map((c) =>
          c.id === cellId
            ? { ...c, filters: [...(c.filters || []), newFilter] }
            : c
        ),
        updatedAt: Date.now(),
      },
    }));
    get().saveToHistory(`Add ${filterType} filter to cell`);
    return newFilter.id;
  },
  
  updateCellFilter: (cellId, filterId, updates) => {
    set((state) => ({
      project: {
        ...state.project,
        cells: state.project.cells.map((c) =>
          c.id === cellId
            ? {
                ...c,
                filters: (c.filters || []).map((f) =>
                  f.id === filterId ? { ...f, ...updates } : f
                ),
              }
            : c
        ),
        updatedAt: Date.now(),
      },
    }));
  },
  
  removeCellFilter: (cellId, filterId) => {
    set((state) => ({
      project: {
        ...state.project,
        cells: state.project.cells.map((c) =>
          c.id === cellId
            ? { ...c, filters: (c.filters || []).filter((f) => f.id !== filterId) }
            : c
        ),
        updatedAt: Date.now(),
      },
    }));
    get().saveToHistory('Remove cell filter');
  },
  
  // ===================
  // History (Undo/Redo)
  // ===================
  
  saveToHistory: (action) => {
    const { project, history, historyIndex, maxHistorySize } = get();
    
    // Remove any future history if we're not at the end
    const newHistory = history.slice(0, historyIndex + 1);
    
    // Add new entry
    newHistory.push({
      id: uuidv4(),
      action,
      state: JSON.parse(JSON.stringify(project)),
      timestamp: Date.now(),
    });
    
    // Limit history size
    if (newHistory.length > maxHistorySize) {
      newHistory.shift();
    }
    
    set({
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });
  },
  
  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      const prevState = history[historyIndex - 1];
      set({
        project: JSON.parse(JSON.stringify(prevState.state)),
        historyIndex: historyIndex - 1,
      });
    }
  },
  
  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      set({
        project: JSON.parse(JSON.stringify(nextState.state)),
        historyIndex: historyIndex + 1,
      });
    }
  },
  
  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,
  
  // ===================
  // UI state actions
  // ===================
  
  setExportDialogOpen: (open) => set({ isExportDialogOpen: open }),
  setFiltersPanelOpen: (open) => set({ isFiltersPanelOpen: open }),
  setAssetsPanelOpen: (open) => set({ isAssetsPanelOpen: open }),
  togglePreviewMode: () => set((state) => ({ previewMode: !state.previewMode })),
  
  setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(5, zoom)) }),
  setPan: (x, y) => set({ panX: x, panY: y }),
  resetView: () => set({ zoom: 1, panX: 0, panY: 0 }),
  
  // ===================
  // Getters
  // ===================
  
  getSelectedCell: () => {
    const { project, selectedCellId } = get();
    return project.cells.find((c) => c.id === selectedCellId);
  },
  
  getSelectedAsset: () => {
    const { project, selectedAssetId } = get();
    return project.assets.find((a) => a.id === selectedAssetId);
  },
  
  getCellAsset: (cellId) => {
    const { project } = get();
    const cell = project.cells.find((c) => c.id === cellId);
    if (!cell?.imageAssetId) return null;
    return project.assets.find((a) => a.id === cell.imageAssetId);
  },
}));
