import React, { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, Alert } from 'react-native';

import ChessBoard, { ChessPiece, Position } from '@/src/components/ChessBoard';

// Importa tudo centralizado
import {
  createInitialBoard,
  getLegalMoves,
  isValidMove,
  getBestMove,
  isKingInCheck,
  isCheckmate,
} from '@/src/chess';

export default function ChessScreen() {
  const [board, setBoard] = useState<(ChessPiece | null)[][]>(
    createInitialBoard()
  );

  const [selected, setSelected] = useState<Position | null>(null);
  const [legalMoves, setLegalMoves] = useState<Position[]>([]);
  const [turn, setTurn] = useState<'white' | 'black'>('white');

  const movePiece = (from: Position, to: Position) => {
    setBoard(prev => {
      const next = prev.map(r => r.map(cell => (cell ? { ...cell } : null)));

      const piece = next[from.row][from.col];
      if (!piece) return next;

      // Promoção de peão
      if (piece.type === 'peao' && (to.row === 0 || to.row === 7)) {
        next[to.row][to.col] = { type: 'rainha', color: piece.color, hasMoved: true };
      } else {
        next[to.row][to.col] = { ...piece, hasMoved: true };
      }
      next[from.row][from.col] = null;

      // En passant
      if (piece.type === 'peao' && from.col !== to.col && !prev[to.row][to.col]) {
        const dir = piece.color === 'white' ? 1 : -1;
        next[to.row + dir][to.col] = null;
      }

      // Roque
      if (piece.type === 'rei' && Math.abs(to.col - from.col) === 2) {
        const row = from.row;
        if (to.col === 6) {
          // roque pequeno
          next[row][5] = next[row][7];
          next[row][7] = null;
        } else if (to.col === 2) {
          // roque grande
          next[row][3] = next[row][0];
          next[row][0] = null;
        }
      }

      return next;
    });
  };

  const handleSquarePress = (row: number, col: number) => {
    if (turn !== 'white') return;

    const piece = board[row][col];

    if (!selected) {
      if (piece && piece.color === 'white') {
        setSelected({ row, col });
        setLegalMoves(getLegalMoves(board, { row, col }));
      }
      return;
    }

    if (isValidMove(board, selected, { row, col })) {
      movePiece(selected, { row, col });
      setTurn('black');

      // 🚨 Aviso de xeque contra pretas
      if (isKingInCheck(board, 'black')) {
        Alert.alert('Atenção', 'O rei preto está em xeque!');
      }
    }

    setSelected(null);
    setLegalMoves([]);
  };

  useEffect(() => {
    if (turn === 'black') {
      setTimeout(() => {
        const move = getBestMove(board, 'black', 2);
        if (move) movePiece(move.from, move.to);
        setTurn('white');

        // 🚨 Aviso de xeque contra brancas
        if (isKingInCheck(board, 'white')) {
          Alert.alert('Atenção', 'O rei branco está em xeque!');
        }
      }, 400);
    }
  }, [turn, board]);

  const status = (() => {
    if (isCheckmate(board, turn)) {
      return `Xeque-mate! ${turn === 'white' ? 'Pretas' : 'Brancas'} venceram`;
    }
    if (isKingInCheck(board, turn)) return `Xeque contra ${turn}`;
    return `Turno: ${turn}`;
  })();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Xadrez</Text>
      <Text style={styles.turn}>{status}</Text>

      <ChessBoard
        board={board}
        selected={selected}
        legalMoves={legalMoves}
        onSquarePress={handleSquarePress}
      />

      <Text style={styles.footer}>Regras completas: roque, en passant, promoção e xeque</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: 'bold' },
  turn: { marginVertical: 8 },
  footer: { marginTop: 10, fontSize: 12, color: '#666' },
});