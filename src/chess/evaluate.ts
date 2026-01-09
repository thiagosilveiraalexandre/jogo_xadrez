import { ChessPiece } from '@/src/components/ChessBoard';
import { isKingInCheck } from './check';
import { isCheckmate } from './checkmate';

type Board = (ChessPiece | null)[][];

const pieceValue: Record<ChessPiece['type'], number> = {
  peao: 100,   // valores multiplicados para evitar floats
  cavalo: 320,
  bispo: 330,
  torre: 500,
  rainha: 900,
  rei: 20000,  // valor alto para proteger o rei
};

/* ======================
   Avaliação do tabuleiro
====================== */
export function evaluateBoard(
  board: Board,
  color: 'white' | 'black'
): number {
  let score = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;

      const value = pieceValue[piece.type];

      // material
      if (piece.color === color) {
        score += value;
        // bônus de posição (exemplo simples: peões avançados valem mais)
        if (piece.type === 'peao') {
          score += piece.color === 'white' ? (6 - r) * 10 : r * 10;
        }
      } else {
        score -= value;
        if (piece.type === 'peao') {
          score -= piece.color === 'white' ? (6 - r) * 10 : r * 10;
        }
      }
    }
  }

  // Penaliza check
  if (isKingInCheck(board, color)) score -= 50;
  if (isKingInCheck(board, color === 'white' ? 'black' : 'white')) score += 50;

  // Checkmate é decisivo
  if (isCheckmate(board, color)) score -= 999999;
  if (isCheckmate(board, color === 'white' ? 'black' : 'white'))
    score += 999999;

  return score;
}