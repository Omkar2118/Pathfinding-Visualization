import { GridNode } from '../types';

export function randomMaze(grid: GridNode[][], startNode: GridNode, endNode: GridNode) {
  const walls: GridNode[] = [];
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      if (
        (row === startNode.row && col === startNode.col) ||
        (row === endNode.row && col === endNode.col)
      ) {
        continue;
      }
      if (Math.random() < 0.3) {
        walls.push(grid[row][col]);
      }
    }
  }
  return walls;
}

export function recursiveDivisionMaze(
  grid: GridNode[][],
  startNode: GridNode,
  endNode: GridNode
) {
  const walls: GridNode[] = [];
  addOuterWalls(grid, walls);
  divide(grid, 1, grid.length - 2, 1, grid[0].length - 2, chooseOrientation(grid[0].length - 2, grid.length - 2), walls);
  
  // ensure start/end are not walls
  return walls.filter(w => !(w.row === startNode.row && w.col === startNode.col) && !(w.row === endNode.row && w.col === endNode.col));
}

function addOuterWalls(grid: GridNode[][], walls: GridNode[]) {
  for (let row = 0; row < grid.length; row++) {
    if (row === 0 || row === grid.length - 1) {
      for (let col = 0; col < grid[0].length; col++) {
        walls.push(grid[row][col]);
      }
    } else {
      walls.push(grid[row][0]);
      walls.push(grid[row][grid[0].length - 1]);
    }
  }
}

function divide(
  grid: GridNode[][],
  rowStart: number,
  rowEnd: number,
  colStart: number,
  colEnd: number,
  orientation: 'HORIZONTAL' | 'VERTICAL',
  walls: GridNode[]
) {
  if (rowEnd < rowStart || colEnd < colStart) {
    return;
  }

  const isHorizontal = orientation === 'HORIZONTAL';

  // Find a valid wall index (must be even, so passages are on odd)
  let possibleRows = [];
  for (let i = rowStart; i <= rowEnd; i += 2) {
    possibleRows.push(i);
  }
  let possibleCols = [];
  for (let i = colStart; i <= colEnd; i += 2) {
    possibleCols.push(i);
  }

  const currentRow = possibleRows[Math.floor(Math.random() * possibleRows.length)];
  const currentCol = possibleCols[Math.floor(Math.random() * possibleCols.length)];

  // Find a valid passage index
  let possiblePassageRows = [];
  for (let i = rowStart - 1; i <= rowEnd + 1; i += 2) {
    possiblePassageRows.push(i);
  }
  let possiblePassageCols = [];
  for (let i = colStart - 1; i <= colEnd + 1; i += 2) {
    possiblePassageCols.push(i);
  }

  const randomRowPassage = possiblePassageRows[Math.floor(Math.random() * possiblePassageRows.length)];
  const randomColPassage = possiblePassageCols[Math.floor(Math.random() * possiblePassageCols.length)];

  if (isHorizontal) {
    if (possibleRows.length === 0) return;
    for (let col = colStart - 1; col <= colEnd + 1; col++) {
      if (col !== randomColPassage && currentRow !== undefined && currentRow >= rowStart && currentRow <= rowEnd) {
        walls.push(grid[currentRow][col]);
      }
    }
    // recursive call
    if (currentRow !== undefined) {
      divide(grid, rowStart, currentRow - 2, colStart, colEnd, chooseOrientation(colEnd - colStart + 1, currentRow - 2 - rowStart + 1), walls);
      divide(grid, currentRow + 2, rowEnd, colStart, colEnd, chooseOrientation(colEnd - colStart + 1, rowEnd - (currentRow + 2) + 1), walls);
    }
  } else {
    if (possibleCols.length === 0) return;
    for (let row = rowStart - 1; row <= rowEnd + 1; row++) {
      if (row !== randomRowPassage && currentCol !== undefined && currentCol >= colStart && currentCol <= colEnd) {
        walls.push(grid[row][currentCol]);
      }
    }
    // recursive call
    if (currentCol !== undefined) {
      divide(grid, rowStart, rowEnd, colStart, currentCol - 2, chooseOrientation(currentCol - 2 - colStart + 1, rowEnd - rowStart + 1), walls);
      divide(grid, rowStart, rowEnd, currentCol + 2, colEnd, chooseOrientation(colEnd - (currentCol + 2) + 1, rowEnd - rowStart + 1), walls);
    }
  }
}

function chooseOrientation(width: number, height: number): 'HORIZONTAL' | 'VERTICAL' {
  if (width < height) {
    return 'HORIZONTAL';
  } else if (height < width) {
    return 'VERTICAL';
  } else {
    return Math.random() < 0.5 ? 'HORIZONTAL' : 'VERTICAL';
  }
}
