// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Lobby from './Lobby';

describe('Lobby', () => {
  it('lets an owner select only a guest', () => {
    const onSelect = vi.fn();
    render(<Lobby
      participants={[
        { id: 'owner', role: 'OWNER' },
        { id: 'guest-1', role: 'GUEST' },
        { id: 'guest-2', role: 'GUEST' },
      ]}
      me={{ id: 'owner', role: 'OWNER' }}
      onSelectOpponent={onSelect}
    />);

    expect(screen.queryByRole('button', { name: /owner/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /select guest-1/i }));
    expect(onSelect).toHaveBeenCalledWith('guest-1');
  });
});
