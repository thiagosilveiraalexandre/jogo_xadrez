// src/chess/index.ts

export { createInitialBoard } from './board';
export { getLegalMoves } from './legalMoves';
export { isValidMove } from './moves';
export { isKingInCheck } from './check';
export { isCheckmate } from './checkmate';
export { evaluateBoard } from './evaluate';
export { getBestMove } from './ai';

// Tipos centrais
export type { Position } from '@/src/components/ChessBoard';
export type { Board } from './board';