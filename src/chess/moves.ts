import { ChessPiece } from '@/src/components/ChessBoard';
import { isKingInCheck } from './check';

export type Position = { row: number; col: number; };
type Board = (ChessPiece | null)[][];

/* utilitários (mantém os teus) */
function isInsideBoard(pos: Position): boolean {
  return pos.row >= 0 && pos.row < 8 && pos.col >= 0 && pos.col < 8;
}
function isSameColor(board: Board, from: Position, to: Position): boolean {
  const a = board[from.row][from.col];
  const b = board[to.row][to.col];
  return !!a && !!b && a.color === b.color;
}
function isPathClear(board: Board, from: Position, to: Position): boolean {
  const rowStep = Math.sign(to.row - from.row);
  const colStep = Math.sign(to.col - from.col);
  let r = from.row + rowStep;
  let c = from.col + colStep;
  while (r !== to.row || c !== to.col) {
    if (board[r][c] !== null) return false;
    r += rowStep;
    c += colStep;
  }
  return true;
}

/* função principal */
export function isValidMove(
  board: Board,
  from: Position,
  to: Position,
  lastMove?: { from: Position; to: Position; piece: ChessPiece },
  state?: { kingMoved?: boolean; rookMoved?: { left: boolean; right: boolean } }
): boolean {
  if (!isInsideBoard(to)) return false;

  const piece = board[from.row][from.col];
  if (!piece) return false;

  if (isSameColor(board, from, to)) return false;

  // bloqueia captura do rei adversário
  const target = board[to.row][to.col];
  if (target?.type === 'rei') return false;

  let legal = false;
  switch (piece.type) {
    case 'peao':
      legal = pawnMove(board, piece, from, to, lastMove);
      break;
    case 'torre':
      legal = rookMove(board, from, to);
      break;
    case 'cavalo':
      legal = knightMove(from, to);
      break;
    case 'bispo':
      legal = bishopMove(board, from, to);
      break;
    case 'rainha':
      legal = queenMove(board, from, to);
      break;
    case 'rei':
      legal = kingMove(board, from, to, state);
      break;
    default:
      legal = false;
  }
  if (!legal) return false;

  // simula o movimento e verifica se deixa o próprio rei em xeque
  const copy: Board = board.map(r => r.map(cell => (cell ? { ...cell } : null)));
  copy[to.row][to.col] = copy[from.row][from.col];
  copy[from.row][from.col] = null;

  // en passant (remoção do peão capturado) na simulação:
  if (piece.type === 'peao' && from.col !== to.col && !board[to.row][to.col]) {
    const dir = piece.color === 'white' ? 1 : -1;
    copy[to.row + dir][to.col] = null;
  }
  // roque (move a torre junto) na simulação:
  if (piece.type === 'rei' && Math.abs(to.col - from.col) === 2) {
    const row = from.row;
    if (to.col === 6) { // pequeno
      copy[row][5] = copy[row][7];
      copy[row][7] = null;
    } else if (to.col === 2) { // grande
      copy[row][3] = copy[row][0];
      copy[row][0] = null;
    }
  }

  // se após o lance o próprio rei ficar em xeque, é ilegal
  if (isKingInCheck(copy, piece.color)) return false;

  return true;
}

/* movimentos das peças (mantém os teus) */
function pawnMove(
  board: Board,
  piece: ChessPiece,
  from: Position,
  to: Position,
  lastMove?: { from: Position; to: Position; piece: ChessPiece }
): boolean {
  const dir = piece.color === 'white' ? -1 : 1;
  const startRow = piece.color === 'white' ? 6 : 1;

  if (from.col === to.col && to.row === from.row + dir && board[to.row][to.col] === null) return true;

  if (
    from.col === to.col &&
    from.row === startRow &&
    to.row === from.row + dir * 2 &&
    board[from.row + dir][from.col] === null &&
    board[to.row][to.col] === null
  ) return true;

  if (
    Math.abs(from.col - to.col) === 1 &&
    to.row === from.row + dir &&
    board[to.row][to.col] &&
    board[to.row][to.col]!.color !== piece.color
  ) return true;

  if (
    lastMove &&
    lastMove.piece.type === 'peao' &&
    Math.abs(lastMove.to.row - lastMove.from.row) === 2 &&
    lastMove.to.row === from.row &&
    Math.abs(lastMove.to.col - from.col) === 1 &&
    to.row === from.row + dir &&
    to.col === lastMove.to.col
  ) return true;

  return false;
}

function rookMove(board: Board, from: Position, to: Position): boolean {
  if (from.row !== to.row && from.col !== to.col) return false;
  return isPathClear(board, from, to);
}
function knightMove(from: Position, to: Position): boolean {
  const dr = Math.abs(from.row - to.row);
  const dc = Math.abs(from.col - to.col);
  return (dr === 2 && dc === 1) || (dr === 1 && dc === 2);
}
function bishopMove(board: Board, from: Position, to: Position): boolean {
  if (Math.abs(from.row - to.row) !== Math.abs(from.col - to.col)) return false;
  return isPathClear(board, from, to);
}
function queenMove(board: Board, from: Position, to: Position): boolean {
  const isStraight = from.row === to.row || from.col === to.col;
  const isDiagonal = Math.abs(from.row - to.row) === Math.abs(from.col - to.col);
  if (!isStraight && !isDiagonal) return false;
  return isPathClear(board, from, to);
}
function kingMove(
  board: Board,
  from: Position,
  to: Position,
  state?: { kingMoved?: boolean; rookMoved?: { left: boolean; right: boolean } }
): boolean {
  const dr = Math.abs(from.row - to.row);
  const dc = Math.abs(from.col - to.col);

  if (dr <= 1 && dc <= 1) return true;

  // roque: precisa path livre e rei/torre não terem se movido
  if (state?.kingMoved) return false;
  if (dr === 0 && dc === 2) {
    const row = from.row;
    const isKingside = to.col > from.col;
    const rookCol = isKingside ? 7 : 0;
    const rook = board[row][rookCol];
    if (!rook || rook.type !== 'torre') return false;

    const rookMoved = isKingside ? state?.rookMoved?.right : state?.rookMoved?.left;
    if (rookMoved) return false;

    const pathClear = isPathClear(board, from, { row, col: rookCol });
    if (!pathClear) return false;

    // OBS: a verificação de casas atacadas é feita na simulação pelo isKingInCheck(copy, piece.color)
    return true;
  }
  return false;
}