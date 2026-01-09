import { ChessPiece, Position } from '@/src/components/ChessBoard';
import { getLegalMoves } from './legalMoves';
import { evaluateBoard } from './evaluate';

type Board = (ChessPiece | null)[][];

type Move = {
  from: Position;
  to: Position;
};

export function getBestMove(
  board: Board,
  color: 'white' | 'black',
  depth = 2 // profundidade padrão
): Move | null {
  let bestMove: Move | null = null;
  let bestScore = -Infinity;

  const moves = generateAllMoves(board, color);

  for (const move of moves) {
    const newBoard = simulateMove(board, move);
    const score = minimax(newBoard, depth - 1, false, color);

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

/* ======================
   Funções auxiliares
====================== */

function generateAllMoves(board: Board, color: 'white' | 'black'): Move[] {
  const moves: Move[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row]?.[col];
      if (!piece || piece.color !== color) continue;

      const from = { row, col };
      const legalMoves = getLegalMoves(board, from);

      for (const to of legalMoves) {
        moves.push({ from, to });
      }
    }
  }
  return moves;
}

function simulateMove(board: Board, move: Move): Board {
  const copy: Board = board.map(r => r.map(cell => (cell ? { ...cell } : null)));
  copy[move.to.row][move.to.col] = copy[move.from.row][move.from.col];
  copy[move.from.row][move.from.col] = null;
  return copy;
}

function minimax(
  board: Board,
  depth: number,
  isMaximizing: boolean,
  aiColor: 'white' | 'black'
): number {
  if (depth === 0) {
    return evaluateBoard(board, aiColor);
  }

  const currentColor = isMaximizing ? aiColor : aiColor === 'white' ? 'black' : 'white';
  const moves = generateAllMoves(board, currentColor);

  if (moves.length === 0) {
    return evaluateBoard(board, aiColor);
  }

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      const newBoard = simulateMove(board, move);
      const evalScore = minimax(newBoard, depth - 1, false, aiColor);
      maxEval = Math.max(maxEval, evalScore);
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      const newBoard = simulateMove(board, move);
      const evalScore = minimax(newBoard, depth - 1, true, aiColor);
      minEval = Math.min(minEval, evalScore);
    }
    return minEval;
  }
}