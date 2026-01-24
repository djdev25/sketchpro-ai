
export interface SketchState {
  originalImage: string | null;
  processedImage: string | null;
  isProcessing: boolean;
  error: string | null;
}

export type ToolType = 'brush' | 'eraser';

export interface DrawingConfig {
  color: string;
  lineWidth: number;
  tool: ToolType;
}
