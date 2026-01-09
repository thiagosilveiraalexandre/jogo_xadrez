import { ChessPiece } from '@/src/components/ChessBoard';

type Board = (ChessPiece | null)[][];

export function createInitialBoard(): Board {
  const board: Board = Array(8).fill(null).map(() => Array(8).fill(null));

  // Rei branco em e1 (linha 7, coluna 4)
  board[7][4] = { type: 'rei', color: 'white' };

  // Torre branca em h1 (linha 7, coluna 7)
  board[7][7] = { type: 'torre', color: 'white' };

  // Rei preto em e8 (linha 0, coluna 4)
  board[0][4] = { type: 'rei', color: 'black' };

  // Torre preta em a8 (linha 0, coluna 0)
  board[0][0] = { type: 'torre', color: 'black' };

  return board;
}