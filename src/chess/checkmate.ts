import { ChessPiece, Position } from '@/src/components/ChessBoard';
import { getLegalMoves } from './legalMoves';
import { isKingInCheck } from './check';

type Board = (ChessPiece | null)[][];

/**
 * Verifica se a cor indicada está em xeque-mate.
 */
export function isCheckmate(
  board: Board,
  color: 'white' | 'black',
  lastMove?: { from: Position; to: Position; piece: ChessPiece },
  state?: { kingMoved?: boolean; rookMoved?: { left: boolean; right: boolean } }
): boolean {
  // Se não está em cheque, não pode ser xeque-mate
  if (!isKingInCheck(board, color)) return false;

  // Para cada peça da cor
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (!piece || piece.color !== color) continue;

      const from = { row, col };
      const moves = getLegalMoves(board, from, lastMove, state);

      for (const to of moves) {
        // Simula jogada com cópia profunda
        const copy: Board = board.map(r =>
          r.map(cell => (cell ? { ...cell } : null))
        );

        // Promoção simples para dama
        if (piece.type === 'peao' && (to.row === 0 || to.row === 7)) {
          copy[to.row][to.col] = { type: 'rainha', color: piece.color };
        } else {
          copy[to.row][to.col] = copy[from.row][from.col];
        }
        copy[from.row][from.col] = null;

        // Se após o movimento o rei não está em cheque, não é xeque-mate
        if (!isKingInCheck(copy, color)) {
          return false;
        }
      }
    }
  }

  // Nenhum movimento salva o rei → xeque-mate
  return true;
}