import { GridNode } from '../types';

export function dijkstra(grid: GridNode[][], startNode: GridNode, endNode: GridNode) {
  const visitedNodesInOrder: GridNode[] = [];
  startNode.distance = 0;
  const unvisitedNodes = getAllNodes(grid);

  while (!!unvisitedNodes.length) {
    sortNodesByDistance(unvisitedNodes);
    const closestNode = unvisitedNodes.shift();
    
    // If we encounter a wall or distance is Infinity, we're trapped
    if (!closestNode || closestNode.distance === Infinity) return visitedNodesInOrder;
    
    if (closestNode.isWall) continue;

    closestNode.isVisited = true;
    visitedNodesInOrder.push(closestNode);
    if (closestNode === endNode) return visitedNodesInOrder;
    updateUnvisitedNeighbors(closestNode, grid);
  }
  return visitedNodesInOrder;
}

export function aStar(grid: GridNode[][], startNode: GridNode, endNode: GridNode) {
  const visitedNodesInOrder: GridNode[] = [];
  startNode.gScore = 0;
  startNode.fScore = heuristic(startNode, endNode);
  startNode.distance = 0; // Using distance track similarly

  const unvisitedNodes = getAllNodes(grid);

  while (!!unvisitedNodes.length) {
    unvisitedNodes.sort((nodeA, nodeB) => nodeA.fScore - nodeB.fScore);
    const closestNode = unvisitedNodes.shift();

    if (!closestNode || closestNode.fScore === Infinity) return visitedNodesInOrder;
    if (closestNode.isWall) continue;

    closestNode.isVisited = true;
    visitedNodesInOrder.push(closestNode);
    if (closestNode === endNode) return visitedNodesInOrder;
    
    updateUnvisitedNeighborsAStar(closestNode, grid, endNode);
  }
  return visitedNodesInOrder;
}

export function bfs(grid: GridNode[][], startNode: GridNode, endNode: GridNode) {
  const visitedNodesInOrder: GridNode[] = [];
  const queue: GridNode[] = [startNode];
  startNode.isVisited = true;

  while (queue.length) {
    const currentNode = queue.shift();
    if (!currentNode) continue;
    if (currentNode.isWall && !currentNode.isStart && !currentNode.isEnd) continue;

    visitedNodesInOrder.push(currentNode);
    if (currentNode === endNode) return visitedNodesInOrder;

    const unvisitedNeighbors = getUnvisitedNeighbors(currentNode, grid);
    for (const neighbor of unvisitedNeighbors) {
      if (!neighbor.isVisited) {
        neighbor.isVisited = true;
        neighbor.previousNode = currentNode;
        queue.push(neighbor);
      }
    }
  }
  return visitedNodesInOrder;
}

export function dfs(grid: GridNode[][], startNode: GridNode, endNode: GridNode) {
  const visitedNodesInOrder: GridNode[] = [];
  const stack: GridNode[] = [startNode];

  while (stack.length) {
    const currentNode = stack.pop();
    if (!currentNode || currentNode.isVisited) continue;
    if (currentNode.isWall && !currentNode.isStart && !currentNode.isEnd) continue;

    currentNode.isVisited = true;
    visitedNodesInOrder.push(currentNode);

    if (currentNode === endNode) return visitedNodesInOrder;

    const unvisitedNeighbors = getUnvisitedNeighbors(currentNode, grid);
    // Reverse just to make topological visualization nicer
    unvisitedNeighbors.reverse();
    for (const neighbor of unvisitedNeighbors) {
      if (!neighbor.isVisited) {
        neighbor.previousNode = currentNode;
        stack.push(neighbor);
      }
    }
  }
  return visitedNodesInOrder;
}

function sortNodesByDistance(unvisitedNodes: GridNode[]) {
  unvisitedNodes.sort((nodeA, nodeB) => nodeA.distance - nodeB.distance);
}

function updateUnvisitedNeighbors(node: GridNode, grid: GridNode[][]) {
  const unvisitedNeighbors = getUnvisitedNeighbors(node, grid);
  for (const neighbor of unvisitedNeighbors) {
    const tentativeDistance = node.distance + neighbor.weight;
    if (tentativeDistance < neighbor.distance) {
      neighbor.distance = tentativeDistance;
      neighbor.previousNode = node;
    }
  }
}

function updateUnvisitedNeighborsAStar(node: GridNode, grid: GridNode[][], endNode: GridNode) {
  const unvisitedNeighbors = getUnvisitedNeighbors(node, grid);
  for (const neighbor of unvisitedNeighbors) {
    const tentativeGScore = node.gScore + neighbor.weight;
    if (tentativeGScore < neighbor.gScore) {
      neighbor.previousNode = node;
      neighbor.gScore = tentativeGScore;
      neighbor.fScore = neighbor.gScore + heuristic(neighbor, endNode);
    }
  }
}

function heuristic(nodeA: GridNode, nodeB: GridNode) {
  return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
}

function getUnvisitedNeighbors(node: GridNode, grid: GridNode[][]) {
  const neighbors: GridNode[] = [];
  const { col, row } = node;
  if (row > 0) neighbors.push(grid[row - 1][col]); // up
  if (row < grid.length - 1) neighbors.push(grid[row + 1][col]); // down
  if (col > 0) neighbors.push(grid[row][col - 1]); // left
  if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]); // right
  return neighbors.filter(neighbor => !neighbor.isVisited && !neighbor.isWall);
}

function getAllNodes(grid: GridNode[][]) {
  const nodes: GridNode[] = [];
  for (const row of grid) {
    for (const node of row) {
      nodes.push(node);
    }
  }
  return nodes;
}

export function getNodesInShortestPathOrder(finishNode: GridNode) {
  const nodesInShortestPathOrder: GridNode[] = [];
  let currentNode: GridNode | null = finishNode;
  while (currentNode !== null) {
    nodesInShortestPathOrder.unshift(currentNode);
    currentNode = currentNode.previousNode;
  }
  return nodesInShortestPathOrder;
}
