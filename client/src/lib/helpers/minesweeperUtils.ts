import { CellState } from "../stores/useMinesweeper";

/**
 * Generates a new Minesweeper board with randomly placed mines
 * @param rows Number of rows in the board
 * @param cols Number of columns in the board
 * @param mines Number of mines to place
 * @param safeRow Optional row coordinate that should be kept safe (for first click)
 * @param safeCol Optional column coordinate that should be kept safe (for first click)
 * @param safeFirstClick Whether to enforce the safe first click rule
 * @param showAllMines Whether to mark all mines with flags for debugging
 */
export function generateBoard(
  rows: number, 
  cols: number, 
  mines: number,
  safeRow?: number,
  safeCol?: number,
  safeFirstClick: boolean = true,
  showAllMines: boolean = false
): CellState[][] {
  // Initialize empty board
  const board: CellState[][] = Array(rows).fill(null).map((_, rowIndex) => 
    Array(cols).fill(null).map((_, colIndex) => ({
      id: `${rowIndex}-${colIndex}`,
      hasMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacentMines: 0
    }))
  );
  
  // Calculate total cells and adjust mines if necessary
  const totalCells = rows * cols;
  
  // Only consider safe cells if safeFirstClick is enabled
  const safeCellsCount = (safeFirstClick && safeRow !== undefined && safeCol !== undefined) ? 9 : 0; // 3x3 area around first click
  const maxPossibleMines = totalCells - safeCellsCount;
  
  // Ensure we don't try to place more mines than possible
  const actualMines = Math.min(mines, maxPossibleMines);
  
  // Place mines randomly
  let minesPlaced = 0;
  while (minesPlaced < actualMines) {
    const row = Math.floor(Math.random() * rows);
    const col = Math.floor(Math.random() * cols);
    
    // Skip if already has a mine
    if (board[row][col].hasMine) {
      continue;
    }
    
    // Skip if this is the safe cell or adjacent to it (only if safeFirstClick is enabled)
    if (safeFirstClick && safeRow !== undefined && safeCol !== undefined) {
      if (Math.abs(row - safeRow) <= 1 && Math.abs(col - safeCol) <= 1) {
        continue; // Skip this cell to keep the 3x3 area around first click safe
      }
    }
    
    board[row][col].hasMine = true;
    
    // If showAllMines is enabled, mark the mines for visual indication but don't flag them
    // The cell will show with an exclamation mark but can still be clicked on
    if (showAllMines) {
      // We're using a visual indicator that's different from actual flagging
      // The cell component will check for hasMine and showAllMines to display the indicator
    }
    
    minesPlaced++;
    
    // Update adjacent mine counts for neighboring cells
    updateAdjacentMineCounts(board, row, col);
  }
  
  return board;
}

/**
 * Updates the adjacent mine counts for cells neighboring a mine
 */
function updateAdjacentMineCounts(board: CellState[][], row: number, col: number): void {
  const rows = board.length;
  const cols = board[0].length;
  
  // Check all 8 neighboring cells
  for (let r = Math.max(0, row - 1); r <= Math.min(rows - 1, row + 1); r++) {
    for (let c = Math.max(0, col - 1); c <= Math.min(cols - 1, col + 1); c++) {
      // Skip the cell itself
      if (r === row && c === col) {
        continue;
      }
      
      board[r][c].adjacentMines++;
    }
  }
}

/**
 * Reveals a cell and handles cascading reveals for empty cells.
 *
 * Efficiency note: the board is only cloned where it actually changes.
 * Rows are cloned lazily (once, on first write) and only the specific
 * cells touched get new objects — every other row/cell keeps its
 * original reference. Cascading reveals use an explicit queue (BFS)
 * instead of recursive deep-clones, so a flood-fill of N cells does
 * O(rows*cols) work total instead of O(N * rows*cols).
 */
export function revealCell(
  board: CellState[][], 
  row: number, 
  col: number,
  keepMinesHidden: boolean = false
): { newBoard: CellState[][], gameOver: boolean, mineHit: boolean } {
  const rows = board.length;
  const cols = board[0].length;
  const targetCell = board[row][col];

  // If the cell is already revealed or flagged, nothing changes
  if (targetCell.isRevealed || targetCell.isFlagged) {
    return { newBoard: board, gameOver: false, mineHit: false };
  }

  // If the cell has a mine and we're keeping mines hidden (e.g. triple chance),
  // return mineHit without revealing anything
  if (targetCell.hasMine && keepMinesHidden) {
    return { newBoard: board, gameOver: false, mineHit: true };
  }

  // Shallow-clone the board; rows are cloned lazily the first time we
  // write into them so untouched rows/cells keep their original identity
  const newBoard: CellState[][] = board.slice();
  const clonedRows = new Set<number>();

  const revealAt = (r: number, c: number) => {
    if (!clonedRows.has(r)) {
      newBoard[r] = newBoard[r].slice();
      clonedRows.add(r);
    }
    newBoard[r][c] = { ...newBoard[r][c], isRevealed: true };
  };

  // Reveal the cell that was clicked
  revealAt(row, col);

  // If the cell has a mine, game over — reveal all mines
  if (newBoard[row][col].hasMine) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (newBoard[r][c].hasMine && !newBoard[r][c].isRevealed) {
          revealAt(r, c);
        }
      }
    }
    return { newBoard, gameOver: true, mineHit: true };
  }

  // If the cell has no adjacent mines, flood-fill neighboring cells
  // using an explicit queue instead of recursion + deep cloning
  if (newBoard[row][col].adjacentMines === 0) {
    const queue: Array<[number, number]> = [[row, col]];
    const visited = new Set<string>([`${row}-${col}`]);

    while (queue.length > 0) {
      const [r, c] = queue.shift()!;

      for (let nr = Math.max(0, r - 1); nr <= Math.min(rows - 1, r + 1); nr++) {
        for (let nc = Math.max(0, c - 1); nc <= Math.min(cols - 1, c + 1); nc++) {
          if (nr === r && nc === c) continue;

          const key = `${nr}-${nc}`;
          if (visited.has(key)) continue;
          visited.add(key);

          const neighbor = newBoard[nr][nc];
          if (neighbor.isRevealed || neighbor.isFlagged) continue;

          revealAt(nr, nc);

          // Keep expanding through any newly-revealed empty cells
          if (newBoard[nr][nc].adjacentMines === 0) {
            queue.push([nr, nc]);
          }
        }
      }
    }
  }

  return { newBoard, gameOver: false, mineHit: false };
}

/**
 * Toggles a flag on a cell. Only the touched row/cell are cloned;
 * everything else in the board keeps its original object reference.
 */
export function toggleFlag(
  board: CellState[][], 
  row: number, 
  col: number
): { newBoard: CellState[][], flagAdded: boolean } {
  // If the cell is already revealed, do nothing
  if (board[row][col].isRevealed) {
    return { newBoard: board, flagAdded: false };
  }

  const newBoard = board.slice();
  newBoard[row] = newBoard[row].slice();

  const flagAdded = !newBoard[row][col].isFlagged;
  newBoard[row][col] = { ...newBoard[row][col], isFlagged: flagAdded };

  return { newBoard, flagAdded };
}

/**
 * Checks if the game has been won
 * Win condition: All non-mine cells are revealed or all mines are flagged
 */
export function checkWinCondition(board: CellState[][]): boolean {
  const rows = board.length;
  const cols = board[0].length;
  
  // Check if all non-mine cells are revealed
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cell = board[row][col];
      
      // If a non-mine cell is not revealed, game is not won yet
      if (!cell.hasMine && !cell.isRevealed) {
        return false;
      }
      
      // If a mine is not flagged or a non-mine is flagged, not optimal win
      // But we'll still allow winning by revealing all non-mine cells
      // if (cell.hasMine !== cell.isFlagged) {
      //   return false;
      // }
    }
  }
  
  return true;
}

/**
 * Calculates mine probability for every unrevealed, unflagged cell on the
 * board in a single pass, accounting for the *global* remaining mine count.
 *
 * This replaces the old per-cell version, which had two real problems:
 *  1. Accuracy: it only ever looked at constraints touching one target cell,
 *     evaluated each numbered-cell neighborhood mostly independently, and
 *     never used the fact that the board has a fixed total number of mines.
 *     That total is powerful information — e.g. once a component's mines are
 *     mostly pinned down, the rest of the board's odds shift accordingly —
 *     and ignoring it produces systematically wrong probabilities.
 *  2. Efficiency: it was invoked separately per rendered cell, each call
 *     re-scanning the board and (in the worst case) enumerating up to 2^15
 *     configurations from scratch. For a board with many unrevealed cells
 *     that's O(unrevealed * 2^15) per render.
 *
 * The new approach (standard technique used by real Minesweeper solvers):
 *  1. Build one constraint per revealed numbered cell: how many mines remain
 *     among its still-unrevealed neighbors.
 *  2. Union unknown cells that share a constraint into independent
 *     "components" — solving one component doesn't affect another directly.
 *  3. For each component, backtrack over mine/no-mine assignments (pruning
 *     as soon as a fully-assigned constraint is violated) to get, for every
 *     possible mine-count k, how many valid configurations there are and
 *     how many of those place a mine in each cell.
 *  4. Cells touching no numbered cell at all ("unconstrained") are treated
 *     as one more component where any subset of size j is valid, weighted
 *     by C(m, j).
 *  5. Combine every component's mine-count distribution via polynomial
 *     convolution and require the totals to sum to the true remaining mine
 *     count (totalMines - flaggedCount). This is what lets information from
 *     one part of the board correctly influence probabilities elsewhere.
 *
 * Result: one Map<"row-col", probability 0..1> computed once per board
 * state, instead of a recomputation per cell per render.
 */
export function calculateAllMineProbabilities(
  board: CellState[][],
  totalMines: number
): Map<string, number> {
  const rows = board.length;
  const cols = board[0]?.length || 0;
  const probabilities = new Map<string, number>();
  const key = (r: number, c: number) => `${r}-${c}`;

  // Enumerate unrevealed/unflagged cells (the unknowns we want probabilities
  // for) and count flags (assumed correct, standard solver convention).
  const unknownCells: Array<[number, number]> = [];
  const unknownIndex = new Map<string, number>();
  let flaggedCount = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = board[r][c];
      if (cell.isFlagged) {
        flaggedCount++;
      } else if (!cell.isRevealed) {
        unknownIndex.set(key(r, c), unknownCells.length);
        unknownCells.push([r, c]);
      }
    }
  }

  if (unknownCells.length === 0) return probabilities;

  // Build one constraint per revealed numbered cell.
  const constraints: Array<{ remaining: number; cellIdxs: number[] }> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = board[r][c];
      if (!cell.isRevealed || cell.adjacentMines <= 0) continue;

      let flaggedNeighbors = 0;
      const neighborIdxs: number[] = [];
      for (let nr = Math.max(0, r - 1); nr <= Math.min(rows - 1, r + 1); nr++) {
        for (let nc = Math.max(0, c - 1); nc <= Math.min(cols - 1, c + 1); nc++) {
          if (nr === r && nc === c) continue;
          const neighbor = board[nr][nc];
          if (neighbor.isFlagged) {
            flaggedNeighbors++;
          } else if (!neighbor.isRevealed) {
            neighborIdxs.push(unknownIndex.get(key(nr, nc))!);
          }
        }
      }

      if (neighborIdxs.length > 0) {
        constraints.push({ remaining: cell.adjacentMines - flaggedNeighbors, cellIdxs: neighborIdxs });
      }
    }
  }

  const remainingGlobalMines = totalMines - flaggedCount;

  // Union-Find: group unknown cells that share a constraint into components.
  const parent = Array.from({ length: unknownCells.length }, (_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[ra] = rb;
  };
  constraints.forEach((constraint) => {
    for (let i = 1; i < constraint.cellIdxs.length; i++) union(constraint.cellIdxs[0], constraint.cellIdxs[i]);
  });

  const groupCells = new Map<number, number[]>();
  const groupConstraints = new Map<number, typeof constraints>();
  unknownCells.forEach((_, idx) => {
    const root = find(idx);
    if (!groupCells.has(root)) groupCells.set(root, []);
    groupCells.get(root)!.push(idx);
  });
  constraints.forEach((constraint) => {
    const root = find(constraint.cellIdxs[0]);
    if (!groupConstraints.has(root)) groupConstraints.set(root, []);
    groupConstraints.get(root)!.push(constraint);
  });

  // Cells not touched by any constraint go into a shared "unconstrained" pool.
  const unconstrainedCellIdxs: number[] = [];
  groupCells.forEach((cells, root) => {
    if (!groupConstraints.has(root)) unconstrainedCellIdxs.push(...cells);
  });

  const MAX_GROUP_SIZE = 22; // exhaustive backtracking cap; keeps worst case fast

  interface GroupResult {
    cellIdxs: number[];
    countByK: number[]; // countByK[k] = valid configs with exactly k mines
    cellMineCountByK: number[][]; // [localCellIdx][k] = configs w/ k mines placing a mine there
  }
  const groupResults: GroupResult[] = [];

  groupConstraints.forEach((groupConstraintList, root) => {
    const cellIdxs = groupCells.get(root)!;
    const n = cellIdxs.length;

    if (n > MAX_GROUP_SIZE) {
      // Rare (very large tangled component): fall back to a local weighted
      // average per cell instead of full enumeration, so the UI still shows
      // a reasonable estimate rather than nothing.
      cellIdxs.forEach((idx) => {
        let weightedSum = 0;
        let totalWeight = 0;
        groupConstraintList.forEach((constraint) => {
          if (constraint.cellIdxs.includes(idx)) {
            const weight = 1 / constraint.cellIdxs.length;
            weightedSum += (constraint.remaining / constraint.cellIdxs.length) * weight;
            totalWeight += weight;
          }
        });
        const p = totalWeight > 0 ? weightedSum / totalWeight : 0;
        const [r, c] = unknownCells[idx];
        probabilities.set(key(r, c), Math.min(1, Math.max(0, p)));
      });
      return;
    }

    const localIndexOf = new Map<number, number>();
    cellIdxs.forEach((idx, i) => localIndexOf.set(idx, i));
    const localConstraints = groupConstraintList.map((constraint) => ({
      remaining: constraint.remaining,
      localIdxs: constraint.cellIdxs.map((idx) => localIndexOf.get(idx)!),
    }));

    // Check each constraint as soon as its last (highest-index) cell is
    // assigned — every cell it references is <= that index by construction,
    // so this prunes invalid branches as early as possible.
    const constraintsByLastCell: Array<typeof localConstraints> = Array.from({ length: n }, () => []);
    localConstraints.forEach((constraint) => {
      const lastCell = Math.max(...constraint.localIdxs);
      constraintsByLastCell[lastCell].push(constraint);
    });

    const countByK = new Array(n + 1).fill(0);
    const cellMineCountByK: number[][] = Array.from({ length: n }, () => new Array(n + 1).fill(0));
    const assignment = new Array(n).fill(false);

    const backtrack = (i: number, minesSoFar: number) => {
      if (i === n) {
        countByK[minesSoFar]++;
        for (let j = 0; j < n; j++) if (assignment[j]) cellMineCountByK[j][minesSoFar]++;
        return;
      }
      for (const mine of [false, true]) {
        assignment[i] = mine;
        let ok = true;
        for (const constraint of constraintsByLastCell[i]) {
          let count = 0;
          for (const idx of constraint.localIdxs) count += assignment[idx] ? 1 : 0;
          if (count !== constraint.remaining) {
            ok = false;
            break;
          }
        }
        if (ok) backtrack(i + 1, minesSoFar + (mine ? 1 : 0));
      }
      assignment[i] = false;
    };
    backtrack(0, 0);

    groupResults.push({ cellIdxs, countByK, cellMineCountByK });
  });

  // Treat the unconstrained pool as one more "group": any subset of size j
  // is valid, weighted by C(m, j).
  const binom = (n: number, k: number): number => {
    if (k < 0 || k > n) return 0;
    let res = 1;
    for (let i = 0; i < k; i++) res = (res * (n - i)) / (i + 1);
    return res;
  };
  const m = unconstrainedCellIdxs.length;
  const pools: number[][] = groupResults.map((g) => g.countByK);
  if (m > 0) pools.push(Array.from({ length: m + 1 }, (_, k) => binom(m, k)));

  const convolve = (a: number[], b: number[]): number[] => {
    const res = new Array(a.length + b.length - 1).fill(0);
    for (let i = 0; i < a.length; i++) {
      if (a[i] === 0) continue;
      for (let j = 0; j < b.length; j++) {
        if (b[j] === 0) continue;
        res[i + j] += a[i] * b[j];
      }
    }
    return res;
  };
  const restPolyExcluding = (excludeIndex: number): number[] => {
    let acc = [1];
    pools.forEach((poly, idx) => {
      if (idx !== excludeIndex) acc = convolve(acc, poly);
    });
    return acc;
  };
  const fullPoly = pools.reduce((acc, poly) => convolve(acc, poly), [1]);
  const totalWeight = fullPoly[remainingGlobalMines] ?? 0;

  groupResults.forEach((group, poolIdx) => {
    const restPoly = totalWeight > 0 ? restPolyExcluding(poolIdx) : null;
    const n = group.cellIdxs.length;

    // Fallback expected-value estimate, used only if global weighting
    // yields no valid combination (e.g. an inconsistent board state).
    let totalConfigs = 0;
    let mineWeightedConfigs = 0;
    for (let k = 0; k <= n; k++) {
      totalConfigs += group.countByK[k];
      mineWeightedConfigs += k * group.countByK[k];
    }
    const fallbackP = totalConfigs > 0 ? mineWeightedConfigs / totalConfigs / n : 0;

    for (let localIdx = 0; localIdx < n; localIdx++) {
      let numerator = 0;
      let denominator = 0;
      for (let k = 0; k <= n; k++) {
        const configsWithKMines = group.countByK[k];
        if (configsWithKMines === 0) continue;
        const restWeight = restPoly ? restPoly[remainingGlobalMines - k] ?? 0 : 1;
        denominator += configsWithKMines * restWeight;
        numerator += group.cellMineCountByK[localIdx][k] * restWeight;
      }
      const p = denominator > 0 ? numerator / denominator : fallbackP;
      const [r, c] = unknownCells[group.cellIdxs[localIdx]];
      probabilities.set(key(r, c), Math.min(1, Math.max(0, p)));
    }
  });

  if (m > 0) {
    const poolIdx = pools.length - 1;
    const restPoly = totalWeight > 0 ? restPolyExcluding(poolIdx) : null;
    const countByK = pools[poolIdx];

    let numerator = 0;
    let denominator = 0;
    for (let j = 0; j <= m; j++) {
      const ways = countByK[j];
      if (ways === 0) continue;
      const restWeight = restPoly ? restPoly[remainingGlobalMines - j] ?? 0 : 1;
      denominator += ways * restWeight;
      numerator += j * ways * restWeight;
    }
    const expectedMines = denominator > 0 ? numerator / denominator : (remainingGlobalMines / unknownCells.length) * m;
    const perCellP = Math.min(1, Math.max(0, expectedMines / m));
    unconstrainedCellIdxs.forEach((idx) => {
      const [r, c] = unknownCells[idx];
      probabilities.set(key(r, c), perCellP);
    });
  }

  return probabilities;
}
