import { ChessPiece, Position } from '@/src/components/ChessBoard';
import { isKingInCheck } from './check';

type Board = (ChessPiece | null)[][];

export function getLegalMoves(
  board: Board,
  from: Position,
  lastMove?: { from: Position; to: Position; piece: ChessPiece },
  state?: { kingMoved?: boolean; rookMoved?: { left: boolean; right: boolean } }
): Position[] {
  const moves: Position[] = [];

  if (from.row < 0 || from.row > 7 || from.col < 0 || from.col > 7) {
    return moves;
  }

  const piece = board[from.row]?.[from.col];
  if (!piece) return moves;

  const { type, color } = piece;
  const dir = color === 'white' ? -1 : 1; // direção dos peões

  const inBounds = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;

  switch (type) {
    case 'peao':
      // avanço simples
      if (inBounds(from.row + dir, from.col) && !board[from.row + dir][from.col]) {
        moves.push({ row: from.row + dir, col: from.col });
      }
      // avanço duplo na primeira jogada
      if (
        (color === 'white' && from.row === 6) ||
        (color === 'black' && from.row === 1)
      ) {
        if (
          !board[from.row + dir][from.col] &&
          !board[from.row + 2 * dir][from.col]
        ) {
          moves.push({ row: from.row + 2 * dir, col: from.col });
        }
      }
      // capturas diagonais
      [from.col - 1, from.col + 1].forEach(c => {
        if (inBounds(from.row + dir, c)) {
          const target = board[from.row + dir][c];
          if (target && target.color !== color) {
            moves.push({ row: from.row + dir, col: c });
          }
        }
      });
      // en passant
      if (
        lastMove &&
        lastMove.piece.type === 'peao' &&
        Math.abs(lastMove.to.row - lastMove.from.row) === 2 &&
        lastMove.to.row === from.row &&
        Math.abs(lastMove.to.col - from.col) === 1
      ) {
        moves.push({ row: from.row + dir, col: lastMove.to.col });
      }
      break;

    case 'torre':
      addLinearMoves(board, from, color, moves, [[1,0],[-1,0],[0,1],[0,-1]]);
      break;

    case 'bispo':
      addLinearMoves(board, from, color, moves, [[1,1],[1,-1],[-1,1],[-1,-1]]);
      break;

    case 'rainha':
      addLinearMoves(board, from, color, moves, [
        [1,0],[-1,0],[0,1],[0,-1],
        [1,1],[1,-1],[-1,1],[-1,-1]
      ]);
      break;

    case 'rei': {
      const candidates: Position[] = [];

      // movimentos normais do rei
      [
        [1,0],[-1,0],[0,1],[0,-1],
        [1,1],[1,-1],[-1,1],[-1,-1]
      ].forEach(([dr, dc]) => {
        const r = from.row + dr, c = from.col + dc;
        if (inBounds(r,c)) {
          const target = board[r][c];
          if (!target || target.color !== color) {
            candidates.push({ row: r, col: c });
          }
        }
      });

      // roque
      if (!state?.kingMoved) {
        const row = from.row;
        // roque pequeno
        if (!state?.rookMoved?.right) {
          if (
            !board[row][5] && !board[row][6] &&
            board[row][7]?.type === 'torre'
          ) {
            candidates.push({ row, col: 6 });
          }
        }
        // roque grande
        if (!state?.rookMoved?.left) {
          if (
            !board[row][1] && !board[row][2] && !board[row][3] &&
            board[row][0]?.type === 'torre'
          ) {
            candidates.push({ row, col: 2 });
          }
        }
      }

      // 🔎 filtra casas atacadas
      for (const to of candidates) {
        const copy: Board = board.map(r => r.map(cell => (cell ? { ...cell } : null)));
        copy[to.row][to.col] = copy[from.row][from.col];
        copy[from.row][from.col] = null;

        if (!isKingInCheck(copy, color)) {
          moves.push(to);
        }
      }
      break;
    }

    case 'cavalo':
      [
        [2,1],[2,-1],[-2,1],[-2,-1],
        [1,2],[1,-2],[-1,2],[-1,-2]
      ].forEach(([dr, dc]) => {
        const r = from.row + dr, c = from.col + dc;
        if (inBounds(r,c)) {
          const target = board[r][c];
          if (!target || target.color !== color) {
            moves.push({ row: r, col: c });
          }
        }
      });
      break;
  }

  return moves;
}

/**
 * Adiciona movimentos lineares (torre, bispo, rainha).
 */
function addLinearMoves(
  board: Board,
  from: Position,
  color: 'white' | 'black',
  moves: Position[],
  directions: number[][]
) {
  const inBounds = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;

  for (const [dr, dc] of directions) {
    let r = from.row + dr;
    let c = from.col + dc;
    while (inBounds(r, c)) {
      const target = board[r][c];
      if (!target) {
        moves.push({ row: r, col: c });
      } else {
        if (target.color !== color) {
          moves.push({ row: r, col: c });
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }
}