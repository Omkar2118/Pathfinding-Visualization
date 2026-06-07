export interface GridNode {
  col: number;
  row: number;
  isStart: boolean;
  isEnd: boolean;
  isWall: boolean;
  isWeight: boolean; /* New property */
  weight: number; /* New property */
  isVisited: boolean;
  distance: number;
  previousNode: GridNode | null;
  // For A*
  fScore: number;
  gScore: number;
  hScore: number;
}
