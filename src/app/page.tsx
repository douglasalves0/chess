"use client";

import { useState, useEffect } from 'react';
import { Chess } from '@/engine/main';
import { PieceType } from '@/engine/types/piece_type';
import { Piece } from '@/engine/types/piece';
import { Move } from '@/engine/types/move';

// Mapeamento dos símbolos Unicode para as peças
const pieceSymbols: Record<PieceType, { white: string; black: string }> = {
  pawn: { white: '♙', black: '♟︎' },
  horse: { white: '♘', black: '♞' },
  bishop: { white: '♗', black: '♝' },
  rook: { white: '♖', black: '♜' },
  queen: { white: '♕', black: '♛' },
  king: { white: '♔', black: '♚' },
};

export default function Home() {
  const [chess] = useState<Chess>(() => new Chess());
  const [board, setBoard] = useState<Piece[][]>([]);
  const [selected, setSelected] = useState<{ row: number; col: number } | null>(null);
  const [message, setMessage] = useState<string>('');

  // Atualiza o tabuleiro inicial
  useEffect(() => {
    setBoard(chess.status());
  }, [chess]);

  // Função para tratar cliques no tabuleiro
  const handleClick = async (row: number, col: number) => {
    const square = board[row][col];
    // Selecionar apenas peças brancas
    if (!selected) {
      if (square && square.color === 'white') {
        setSelected({ row, col });
        setMessage(`Selecionado ${square.piece} em ${String.fromCharCode(65 + + 7 - col)}${8 - (7-row)}`);
      }
      return;
    }

    // Tentar mover
    const move: Move = { from_row: selected.row, from_col: selected.col, to_row: row, to_col: col };
    try {
      chess.play(move);
      setBoard(chess.status());
      setMessage(`Você jogou de ${String.fromCharCode(65 + 7 - move.from_col)}${8 - (7 - move.from_row)} para ${String.fromCharCode(65 + 7 - move.to_col)}${8 - (7 - move.to_row)}`);
      setSelected(null);
      await new Promise(r => setTimeout(r, 100));
      // Jogada da máquina
      const [val, best] = chess.better_move();
      chess.play(best);
      setBoard(chess.status());
      setMessage(prev => prev + ` | Máquina jogou de ${String.fromCharCode(65 + 7 - best.from_col)}${8 - (7-best.from_row)} para ${String.fromCharCode(65 + 7 - best.to_col)}${8 - (7-best.to_row)} | Eval: ${val * (chess.history.length % 2 == 1 ? 1 : -1)}`);
    } catch (e) {
      console.error(e);
      setMessage('Jogada inválida. Tente novamente.');
      setSelected(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 20 }}>
      <h1>Jogue Xadrez: Você (Brancas) vs Máquina (Pretas)</h1>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(8, 60px)',
          gridTemplateRows: 'repeat(8, 60px)',
          border: '2px solid #333',
        }}
      >
        {/* Renderiza o tabuleiro invertido */}
        {Array.from({ length: 8 }).map((_, displayRow) =>
          Array.from({ length: 8 }).map((_, displayCol) => {
            // Converte coordenadas de exibição para índices reais invertidos
            const row = 7 - displayRow;
            const col = 7 - displayCol;
            const cell = board[row]?.[col] || null;
            const isDark = (row + col) % 2 === 1;
            const bgColor = isDark ? '#769656' : '#eeeed2';
            const isSelected = selected?.row === row && selected?.col === col;
            return (
              <div
                key={`${displayRow}-${displayCol}`}
                onClick={() => handleClick(row, col)}
                style={{
                  width: 60,
                  height: 60,
                  lineHeight: '60px',
                  textAlign: 'center',
                  fontSize: 32,
                  backgroundColor: isSelected ? '#f6f669' : bgColor,
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
              >
                {cell ? pieceSymbols[cell.piece][cell.color] : ''}
              </div>
            );
          })
        )}
      </div>
      <p style={{ marginTop: 10 }}>{message}</p>
    </div>
  );
}
