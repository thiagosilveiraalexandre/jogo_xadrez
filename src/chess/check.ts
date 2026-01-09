import { ChessPiece, Position } from '@/src/components/ChessBoard';
import { getLegalMoves } from './legalMoves';

type Board = (ChessPiece | null)[][];

/**
 * Verifica se o rei da cor indicada está em xeque.
 */
export function isKingInCheck(board: Board, color: 'white' | 'black'): boolean {
  // encontra a posição do rei da cor
  let kingPos: Position | null = null;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece?.type === 'rei' && piece.color === color) {
        kingPos = { row: r, col: c };
        break;
      }
    }
  }
  if (!kingPos) return false;

  // verifica se alguma peça adversária ataca o rei
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color === color) continue;

      // 🚫 ignora o rei adversário para evitar recursão infinita
      if (piece.type === 'rei') continue;

      const from = { row: r, col: c };
      const moves = getLegalMoves(board, from);

      if (moves.some(m => m.row === kingPos!.row && m.col === kingPos!.col)) {
        return true;
      }
    }
  }

  return false;
}