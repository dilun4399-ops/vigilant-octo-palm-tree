export enum SnowflakeType {
  KOCH = 'KOCH',
  STAR = 'STAR',
  DENDRITIC = 'DENDRITIC',
  GEOMETRIC = 'GEOMETRIC',
  FERN = 'FERN',
  ORGANIC = 'ORGANIC'
}

export interface SnowflakeParams {
  size: number;
  branches: number;
  complexity: number;
  alpha: number;
  saturation: number;
  glow: number;
  rotation: number; // in radians
  branchAngle: number; // for specific types
}

export interface SnowflakeConfig {
  id: string;
  name: string;
  type: SnowflakeType;
  params: SnowflakeParams;
  timestamp: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface TouchState {
  pointers: Map<number, Point>;
  center: Point;
  initialDistance: number;
  initialAngle: number;
  scaleBase: number;
  rotationBase: number;
}

export interface HistoryState {
  past: SnowflakeConfig[];
  present: SnowflakeConfig;
  future: SnowflakeConfig[];
}