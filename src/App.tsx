import React, { useState, useEffect, useRef } from 'react';
import { Play, RefreshCw, RefreshCcw, MousePointer2 } from 'lucide-react';
import { GridNode } from './types';
import { dijkstra, aStar, bfs, dfs, getNodesInShortestPathOrder } from './lib/pathfinding';
import { randomMaze, recursiveDivisionMaze } from './lib/maze';

const GRID_ROWS = 21;
const GRID_COLS = 51;
const INITIAL_START_ROW = 10;
const INITIAL_START_COL = 10;
const INITIAL_END_ROW = 10;
const INITIAL_END_COL = 40;

const createNode = (row: number, col: number): GridNode => {
  return {
    col,
    row,
    isStart: row === INITIAL_START_ROW && col === INITIAL_START_COL,
    isEnd: row === INITIAL_END_ROW && col === INITIAL_END_COL,
    isWall: false,
    isWeight: false,
    weight: 1,
    distance: Infinity,
    isVisited: false,
    previousNode: null,
    fScore: Infinity,
    gScore: Infinity,
    hScore: Infinity,
  };
};

const getInitialGrid = (): GridNode[][] => {
  const grid: GridNode[][] = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    const currentRow: GridNode[] = [];
    for (let col = 0; col < GRID_COLS; col++) {
      currentRow.push(createNode(row, col));
    }
    grid.push(currentRow);
  }
  return grid;
};

type Algorithm = "Dijkstra's" | 'A* Search' | 'BFS' | 'DFS';

export default function App() {
  const [grid, setGrid] = useState<GridNode[][]>([]);
  const [mouseIsPressed, setMouseIsPressed] = useState(false);
  const [dragType, setDragType] = useState<'START' | 'END' | 'WALL' | 'WEIGHT' | null>(null);
  const [drawMode, setDrawMode] = useState<'WALL' | 'WEIGHT'>('WALL');
  const [isRunning, setIsRunning] = useState(false);
  const [selectedAlgo, setSelectedAlgo] = useState<Algorithm>("Dijkstra's");
  
  const startNodeRef = useRef({ row: INITIAL_START_ROW, col: INITIAL_START_COL });
  const endNodeRef = useRef({ row: INITIAL_END_ROW, col: INITIAL_END_COL });
  
  const isRunningRef = useRef(false);

  useEffect(() => {
    setGrid(getInitialGrid());
  }, []);

  const clearGrid = () => {
    if (isRunning) return;
    const newGrid = getInitialGrid();
    startNodeRef.current = { row: INITIAL_START_ROW, col: INITIAL_START_COL };
    endNodeRef.current = { row: INITIAL_END_ROW, col: INITIAL_END_COL };
    setGrid(newGrid);
    resetNodeClasses();
  };

  const clearPath = () => {
    if (isRunning) return;
    const newGrid = grid.map(row => 
      row.map(node => ({
        ...node,
        distance: Infinity,
        isVisited: false,
        previousNode: null,
        fScore: Infinity,
        gScore: Infinity,
        hScore: Infinity
      }))
    );
    setGrid(newGrid);
    resetPathClasses();
  };

  const resetPathClasses = () => {
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const node = document.getElementById(`node-${row}-${col}`);
        if (!node) continue;
        if (node.className.includes('node-visited') || node.className.includes('node-shortest-path')) {
           const gridNode = grid[row][col];
           if (gridNode.isWeight) {
             node.className = `node w-5 h-5 sm:w-6 sm:h-6 border border-slate-300 bg-sky-200 transition-colors duration-200`;
           } else {
             node.className = `node w-5 h-5 sm:w-6 sm:h-6 border border-blue-900/10 bg-white transition-colors duration-200`;
           }
        }
      }
    }
  };

  const resetNodeClasses = () => {
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const node = document.getElementById(`node-${row}-${col}`);
        if (!node) continue;
        const isStart = row === startNodeRef.current.row && col === startNodeRef.current.col;
        const isEnd = row === endNodeRef.current.row && col === endNodeRef.current.col;
        const gridNode = grid[row]?.[col];
        const isWeight = gridNode?.isWeight;
        let className = `node w-5 h-5 sm:w-6 sm:h-6 border transition-colors duration-200`;
        if (isStart) className += ' border-blue-900/10 bg-green-500 scale-110 shadow-md ring-2 ring-green-600/50 rounded-sm z-10 node-start';
        else if (isEnd) className += ' border-blue-900/10 bg-red-500 scale-110 shadow-md ring-2 ring-red-600/50 rounded-sm z-10 node-end';
        else if (isWeight) className += ' border-slate-300 bg-sky-200';
        else className += ' border-blue-900/10 bg-white';
        node.className = className;
      }
    }
  };

  const generateMaze = async (type: 'RANDOM' | 'DIVISION') => {
    if (isRunning) return;
    clearGrid();
    setIsRunning(true);
    isRunningRef.current = true;
    
    // We recreate grid to clear walls instantly before animation
    const initializedGrid = getInitialGrid();
    
    const startNode = initializedGrid[startNodeRef.current.row][startNodeRef.current.col];
    const endNode = initializedGrid[endNodeRef.current.row][endNodeRef.current.col];
    
    let wallsToAnimate: GridNode[] = [];
    if (type === 'RANDOM') {
      wallsToAnimate = randomMaze(initializedGrid, startNode, endNode);
    } else {
      wallsToAnimate = recursiveDivisionMaze(initializedGrid, startNode, endNode);
    }

    for (let i = 0; i < wallsToAnimate.length; i++) {
        if (!isRunningRef.current) break;
        const wall = wallsToAnimate[i];
        initializedGrid[wall.row][wall.col].isWall = true;
        const el = document.getElementById(`node-${wall.row}-${wall.col}`);
        if (el) el.className = `node w-5 h-5 sm:w-6 sm:h-6 border border-slate-700 bg-slate-800 transition-colors duration-200 node-wall animate-wall-appear`;
        await new Promise(r => setTimeout(r, 10)); // animation delay
    }

    setGrid(initializedGrid);
    setIsRunning(false);
    isRunningRef.current = false;
  };

  const handleMouseDown = (row: number, col: number) => {
    if (isRunning) return;
    
    if (row === startNodeRef.current.row && col === startNodeRef.current.col) {
      setDragType('START');
    } else if (row === endNodeRef.current.row && col === endNodeRef.current.col) {
      setDragType('END');
    } else {
      setDragType(drawMode);
      toggleNodeState(grid, row, col, drawMode);
    }
    setMouseIsPressed(true);
  };

  const handleMouseEnter = (row: number, col: number) => {
    if (!mouseIsPressed || isRunning) return;

    if (dragType === 'START') {
      if (row === endNodeRef.current.row && col === endNodeRef.current.col) return;
      const newGrid = updateStartNode(grid, row, col);
      setGrid(newGrid);
    } else if (dragType === 'END') {
       if (row === startNodeRef.current.row && col === startNodeRef.current.col) return;
      const newGrid = updateEndNode(grid, row, col);
      setGrid(newGrid);
    } else if (dragType === 'WALL' || dragType === 'WEIGHT') {
      toggleNodeState(grid, row, col, dragType);
    }
  };

  const handleMouseUp = () => {
    if (isRunning) return;
    setMouseIsPressed(false);
    setDragType(null);
  };

  const toggleNodeState = (currGrid: GridNode[][], row: number, col: number, type: 'WALL' | 'WEIGHT') => {
    if (
      (row === startNodeRef.current.row && col === startNodeRef.current.col) ||
      (row === endNodeRef.current.row && col === endNodeRef.current.col)
    ) return;
    
    const newGrid = [...currGrid];
    const node = newGrid[row][col];
    
    let newNode = { ...node };
    if (type === 'WALL') {
      newNode.isWall = !node.isWall;
      newNode.isWeight = false;
      newNode.weight = 1;
    } else if (type === 'WEIGHT') {
      newNode.isWeight = !node.isWeight;
      newNode.weight = newNode.isWeight ? 10 : 1;
      newNode.isWall = false;
    }
    
    newGrid[row][col] = newNode;
    setGrid(newGrid);
    
    const el = document.getElementById(`node-${row}-${col}`);
    if (el) {
      if (newNode.isWall) {
          el.className = `node w-5 h-5 sm:w-6 sm:h-6 border border-slate-700 bg-slate-800 transition-colors duration-200 node-wall animate-wall-appear`;
      } else if (newNode.isWeight) {
          el.className = `node w-5 h-5 sm:w-6 sm:h-6 border border-slate-300 bg-sky-200 transition-colors duration-200`;
      } else {
          el.className = `node w-5 h-5 sm:w-6 sm:h-6 border border-blue-900/10 bg-white transition-colors duration-200`;
      }
    }
  };

  const updateStartNode = (currGrid: GridNode[][], row: number, col: number) => {
    const newGrid = [...currGrid];
    
    // reset old start
    const oldRow = startNodeRef.current.row;
    const oldCol = startNodeRef.current.col;
    newGrid[oldRow][oldCol] = { ...newGrid[oldRow][oldCol], isStart: false };
    const oldEl = document.getElementById(`node-${oldRow}-${oldCol}`);
    if (oldEl) oldEl.className = `node w-5 h-5 sm:w-6 sm:h-6 border border-blue-900/10 bg-white transition-colors duration-200`;

    // set new start
    newGrid[row][col] = { ...newGrid[row][col], isStart: true, isWall: false };
    const newEl = document.getElementById(`node-${row}-${col}`);
    if (newEl) newEl.className = 'node w-5 h-5 sm:w-6 sm:h-6 border border-blue-900/10 bg-green-500 scale-110 shadow-md ring-2 ring-green-600/50 rounded-sm z-10 node-start';

    startNodeRef.current = { row, col };
    return newGrid;
  };

  const updateEndNode = (currGrid: GridNode[][], row: number, col: number) => {
    const newGrid = [...currGrid];
    
    // reset old end
    const oldRow = endNodeRef.current.row;
    const oldCol = endNodeRef.current.col;
    newGrid[oldRow][oldCol] = { ...newGrid[oldRow][oldCol], isEnd: false };
    const oldEl = document.getElementById(`node-${oldRow}-${oldCol}`);
    if (oldEl) oldEl.className = `node w-5 h-5 sm:w-6 sm:h-6 border border-blue-900/10 bg-white transition-colors duration-200`;

    // set new end
    newGrid[row][col] = { ...newGrid[row][col], isEnd: true, isWall: false };
    const newEl = document.getElementById(`node-${row}-${col}`);
    if (newEl) newEl.className = 'node w-5 h-5 sm:w-6 sm:h-6 border border-blue-900/10 bg-red-500 scale-110 shadow-md ring-2 ring-red-600/50 rounded-sm z-10 node-end';

    endNodeRef.current = { row, col };
    return newGrid;
  };

  const visualizeAlgorithm = async () => {
    if (isRunning) return;
    clearPath();
    setIsRunning(true);
    isRunningRef.current = true;

    // Reset algo state parameters without mutating wall state to allow re-runs
    const processingGrid = grid.map(r => r.map(n => ({...n, distance: Infinity, isVisited: false, previousNode: null, fScore: Infinity, gScore: Infinity})));

    const startNode = processingGrid[startNodeRef.current.row][startNodeRef.current.col];
    const endNode = processingGrid[endNodeRef.current.row][endNodeRef.current.col];

    let visitedNodesInOrder: GridNode[] = [];
    if (selectedAlgo === "Dijkstra's") visitedNodesInOrder = dijkstra(processingGrid, startNode, endNode);
    else if (selectedAlgo === "A* Search") visitedNodesInOrder = aStar(processingGrid, startNode, endNode);
    else if (selectedAlgo === "BFS") visitedNodesInOrder = bfs(processingGrid, startNode, endNode);
    else if (selectedAlgo === "DFS") visitedNodesInOrder = dfs(processingGrid, startNode, endNode);

    const nodesInShortestPathOrder = getNodesInShortestPathOrder(endNode);
    
    // Animate Visited
    for (let i = 0; i <= visitedNodesInOrder.length; i++) {
        if (!isRunningRef.current) return;

        if (i === visitedNodesInOrder.length) {
            await animateShortestPath(nodesInShortestPathOrder);
            setIsRunning(false);
            isRunningRef.current = false;
            return;
        }

        const node = visitedNodesInOrder[i];
        if (!node.isStart && !node.isEnd) {
            const el = document.getElementById(`node-${node.row}-${node.col}`);
            if (el) {
                // Apply animate class
                el.className = `node w-5 h-5 sm:w-6 sm:h-6 border border-blue-200 bg-blue-400 node-visited animate-visited`;
            }
        }
        await new Promise(resolve => setTimeout(resolve, selectedAlgo === "DFS" ? 20 : 10));
    }
  };

  const animateShortestPath = async (nodesInShortestPathOrder: GridNode[]) => {
    for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
      if (!isRunningRef.current) break;
      const node = nodesInShortestPathOrder[i];
      if (!node.isStart && !node.isEnd) {
        const el = document.getElementById(`node-${node.row}-${node.col}`);
        if (el) el.className = `node w-5 h-5 sm:w-6 sm:h-6 border border-amber-300 bg-amber-400 animate-path node-shortest-path`;
      }
      await new Promise(resolve => setTimeout(resolve, 30));
    }
  };

  const getNodeClassName = (col: number, row: number, isStart: boolean, isEnd: boolean, isWall: boolean, isWeight: boolean) => {
    let cls = "node w-5 h-5 sm:w-6 sm:h-6 border transition-colors duration-200 ";
    if (isStart) cls += "border-blue-900/10 bg-green-500 scale-110 shadow-md ring-2 ring-green-600/50 rounded-sm z-10 node-start";
    else if (isEnd) cls += "border-blue-900/10 bg-red-500 scale-110 shadow-md ring-2 ring-red-600/50 rounded-sm z-10 node-end";
    else if (isWall) cls += "border-slate-700 bg-slate-800 node-wall";
    else if (isWeight) cls += "border-slate-300 bg-sky-200";
    else cls += "border-blue-900/10 bg-white";
    return cls;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* Header & Controls Panel */}
      <header className="border-b border-slate-200 bg-white p-4 sm:p-6 shadow-sm z-20">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            
            <div className="flex items-center gap-3 font-semibold text-xl tracking-tight text-slate-800">
              <div className="bg-blue-100 p-2 rounded-lg border border-blue-200">
                <MousePointer2 className="w-5 h-5 text-blue-600" />
              </div>
              Pathfinding Visualizer
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex flex-wrap items-center gap-2 bg-slate-100/80 p-1.5 rounded-lg border border-slate-200">
                {(["Dijkstra's", "A* Search", "BFS", "DFS"] as Algorithm[]).map((algo) => (
                  <button
                    key={algo}
                    disabled={isRunning}
                    onClick={() => setSelectedAlgo(algo)}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                      selectedAlgo === algo 
                        ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200/50' 
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                    } ${isRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {algo}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-lg border border-slate-200">
                <button
                  disabled={isRunning}
                  onClick={() => setDrawMode('WALL')}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                    drawMode === 'WALL'
                      ? 'bg-white text-slate-800 shadow-sm ring-1 ring-slate-200/50'
                      : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                  } ${isRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  Draw Walls
                </button>
                <button
                  disabled={isRunning}
                  onClick={() => setDrawMode('WEIGHT')}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                    drawMode === 'WEIGHT'
                      ? 'bg-white text-slate-800 shadow-sm ring-1 ring-slate-200/50'
                      : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                  } ${isRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  Draw Weights
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mt-6">
             <div className="flex items-center gap-3">
              <button
                onClick={() => generateMaze('DIVISION')}
                disabled={isRunning}
                className="px-4 py-2 rounded-lg bg-white text-slate-700 font-medium border border-slate-300 hover:bg-slate-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                Recursive Maze
              </button>
              <button
                onClick={() => generateMaze('RANDOM')}
                disabled={isRunning}
                className="px-4 py-2 rounded-lg bg-white text-slate-700 font-medium border border-slate-300 hover:bg-slate-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                Random Maze
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={clearGrid}
                disabled={isRunning}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-red-600 font-medium border border-red-200 hover:bg-red-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                <RefreshCcw className="w-4 h-4" />
                Clear Board
              </button>
              
              <button
                onClick={clearPath}
                disabled={isRunning}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-slate-700 font-medium border border-slate-300 hover:bg-slate-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                <RefreshCw className="w-4 h-4" />
                Clear Path
              </button>

              <button
                 onClick={visualizeAlgorithm}
                 disabled={isRunning}
                 className="flex items-center gap-2 px-6 py-2 rounded-lg bg-blue-600 text-white font-medium shadow-md shadow-blue-500/20 border border-blue-600 hover:bg-blue-700 transition-all hover:-translate-y-[1px] active:translate-y-0 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                 <Play className="w-4 h-4 fill-current" />
                 Visualize {selectedAlgo}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid Area */}
      <main className="flex-1 flex flex-col items-center p-4 sm:p-8 overflow-auto bg-slate-50" onMouseLeave={handleMouseUp}>
         {/* Top Legend */}
          <div className="flex flex-wrap items-center gap-6 mb-8 text-sm font-medium text-slate-600">
             <div className="flex items-center gap-2">
               <div className="w-5 h-5 rounded-sm bg-green-500 ring-2 ring-green-600/50 shadow-sm"></div>
               Start Node
             </div>
             <div className="flex items-center gap-2">
               <div className="w-5 h-5 rounded-sm bg-red-500 ring-2 ring-red-600/50 shadow-sm"></div>
               Target Node
             </div>
             <div className="flex items-center gap-2">
               <div className="w-5 h-5 border border-slate-700 bg-slate-800"></div>
               Wall Node
             </div>
             <div className="flex items-center gap-2">
               <div className="w-5 h-5 border border-slate-300 bg-sky-200"></div>
               Weight Node (Cost: 10)
             </div>
             <div className="flex items-center gap-2">
               <div className="w-5 h-5 border border-blue-900/10 bg-white"></div>
               Unvisited Node
             </div>
             <div className="flex items-center gap-2">
               <div className="w-5 h-5 border border-blue-200 bg-blue-400 opacity-80"></div>
               Visited Node
             </div>
             <div className="flex items-center gap-2">
               <div className="w-5 h-5 border border-amber-300 bg-amber-400"></div>
               Shortest Path
             </div>
          </div>

        <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
          <div 
            className="flex flex-col select-none"
            onMouseLeave={handleMouseUp}
          >
            {grid.map((row, rowIdx) => (
              <div key={rowIdx} className="flex">
                {row.map((node, nodeIdx) => {
                              const { row, col, isStart, isEnd, isWall, isWeight } = node;
                  return (
                    <div
                      key={nodeIdx}
                      id={`node-${row}-${col}`}
                      className={getNodeClassName(col, row, isStart, isEnd, isWall, isWeight)}
                      onMouseDown={() => handleMouseDown(row, col)}
                      onMouseEnter={() => handleMouseEnter(row, col)}
                      onMouseUp={() => handleMouseUp()}
                      onDragStart={(e) => e.preventDefault()}
                    ></div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 max-w-2xl text-center text-slate-500 text-sm">
            Draw walls or weights by clicking and dragging on the empty cells. Move the start and target nodes by dragging them. Note: BFS and DFS do not account for path weights.
        </div>
      </main>
    </div>
  );
}


