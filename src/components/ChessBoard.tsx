import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

export type Position = {
  row: number;
  col: number;
};

export type ChessPiece = {
  type:
    | 'peao'
    | 'torre'
    | 'cavalo'
    | 'bispo'
    | 'rainha'
    | 'rei';
  color: 'white' | 'black';
};

type Props = {
  board: (ChessPiece | null)[][];
  selected: Position | null;
  legalMoves?: Position[];
  onSquarePress: (row: number, col: number) => void;
};

const PIECES: Record<string, string> = {
  white_peao: '♙',
  white_torre: '♖',
  white_cavalo: '♘',
  white_bispo: '♗',
  white_rainha: '♕',
  white_rei: '♔',

  black_peao: '♟',
  black_torre: '♜',
  black_cavalo: '♞',
  black_bispo: '♝',
  black_rainha: '♛',
  black_rei: '♚',
};

export default function ChessBoard({
  board,
  selected,
  legalMoves = [],
  onSquarePress,
}: Props) {
  return (
    <View style={styles.board}>
      {board.map((row, r) =>
        row.map((piece, c) => {
          const isDark = (r + c) % 2 === 1;

          const isSelected =
            selected?.row === r && selected?.col === c;

          const isLegalMove = legalMoves.some(
            m => m.row === r && m.col === c
          );

          return (
            <Pressable
              key={`${r}-${c}`}
              onPress={() => onSquarePress(r, c)}
              style={[
                styles.square,
                { backgroundColor: isDark ? '#769656' : '#eeeed2' },
                isSelected && styles.selected,
              ]}
            >
              {piece && (
                <Text style={styles.piece}>
                  {PIECES[`${piece.color}_${piece.type}`]}
                </Text>
              )}
              {isLegalMove && !piece && (
                <View style={styles.dot} />
              )}
            </Pressable>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    aspectRatio: 1,
    width: '95%',
    maxWidth: 360,
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: 2,
    borderColor: '#333',
  },
  square: {
    width: '12.5%',
    height: '12.5%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  piece: {
    fontSize: 36,
    textAlign: 'center',
  },
  selected: {
    backgroundColor: '#f6f669',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#444',
    opacity: 0.6,
  },
});