<div align="center">
  <img src="public/logo.webp" alt="Musicality Logo" width="128" height="128">
</div>

# CollaGen

A modern web-based collage editor with advanced image processing and color grading capabilities. Create, customize, and export professional-quality photo collages with powerful filtering and text overlay features.

<div align="center"> 
<img src="https://img.shields.io/badge/next%20js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next JS"/>
<img src="https://img.shields.io/badge/shadcn%2Fui-000000?style=for-the-badge&logo=shadcnui&logoColor=white" alt="ShadCN UI"/>
<img src="https://img.shields.io/badge/Tailwind%20CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS"/>
<img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel"/>
</div>

## Features

### Canvas Management
- Pre-designed grid templates for quick collage setup
- Custom canvas size and aspect ratio configuration
- Real-time grid preview for template selection

### Cell Operations
- Drag-and-drop image placement with intuitive positioning
- Multi-selection and layer management with visible z-index controls
- Text cells with full typography control
- Image transformation tools including scale, rotation, and offset adjustment
- Flexible cell masking with rectangle, rounded rectangle, and circular shapes

### Image Processing
- Real-time filter application on individual cells or globally
- Advanced filters: brightness, contrast, saturation, hue shift, sepia, vignette, film grain, and curves
- WebGL-accelerated image processing for performance
- Quick preset filters (Vintage, Vibrant, B&W, Film)

### Text Editing
- Rich text formatting with font family selection
- Font size, weight, and style controls
- Text alignment options
- Custom text and background colors

### Export
- Multiple export formats: PNG, JPEG, WebP
- Adjustable quality and scale settings
- Real-time dimension preview

### Additional Features
- Undo/redo history for all edits
- Preview mode for viewing final composition
- Zoom controls for precise editing
- Asset library with thumbnail management
- Double-click image panning within cells

## Technology Stack

- **Framework**: Next.js 16 with App Router
- **Build Tool**: Turbopack
- **Styling**: Tailwind CSS v4
- **State Management**: Zustand
- **Image Processing**: WebGL for filter rendering
- **Component Library**: shadcn/ui
- **Icons**: Lucide React
- **Utilities**: UUID for unique IDs, IndexedDB for persistence
