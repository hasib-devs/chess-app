// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ChessBoard from './ChessBoard';

afterEach(cleanup);

describe('ChessBoard', () => {
  it('reports a controlled-board move and does not mutate parent state', () => {
    const onMove = vi.fn();
    render(
      <ChessBoard
        fen="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        orientation="white"
        disabled={false}
        onMove={onMove}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /^w p on e2$/i }));
    fireEvent.click(screen.getByRole('button', { name: /empty square e4/i }));

    expect(onMove).toHaveBeenCalledWith({ from: 'e2', to: 'e4', promotion: 'q' });
  });

  it('does not report moves when disabled', () => {
    const onMove = vi.fn();
    render(
      <ChessBoard
        fen="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        orientation="white"
        disabled
        onMove={onMove}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /^w p on e2$/i }));
    expect(onMove).not.toHaveBeenCalled();
  });
});
