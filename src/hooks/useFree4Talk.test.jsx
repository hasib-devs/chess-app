// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useFree4Talk } from './useFree4Talk';

describe('useFree4Talk', () => {
  it('accepts valid parent-origin READY and participant messages', () => {
    const { result } = renderHook(() => useFree4Talk());

    act(() => {
      window.dispatchEvent(new MessageEvent('message', {
        data: { cmd: 'ME', data: { id: 'owner', role: 'OWNER' } },
        origin: 'https://www.free4talk.com',
        source: window,
      }));
      window.dispatchEvent(new MessageEvent('message', {
        data: {
          cmd: 'PARTICIPANT_LIST',
          data: [{ id: 'owner', role: 'OWNER' }, { id: 'guest', role: 'GUEST' }],
        },
        origin: 'https://www.free4talk.com',
        source: window,
      }));
      window.dispatchEvent(new MessageEvent('message', {
        data: { cmd: 'READY' },
        origin: 'https://www.free4talk.com',
        source: window,
      }));
    });

    expect(result.current.me).toEqual({ id: 'owner', role: 'OWNER' });
    expect(result.current.participantList).toHaveLength(2);
    expect(result.current.isReady).toBe(true);
  });

  it('rejects invalid origin and invalid source', () => {
    const { result } = renderHook(() => useFree4Talk());

    act(() => {
      window.dispatchEvent(new MessageEvent('message', {
        data: { cmd: 'ME', data: { id: 'attacker', role: 'OWNER' } },
        origin: 'https://example.com',
        source: window,
      }));
      window.dispatchEvent(new MessageEvent('message', {
        data: { cmd: 'ME', data: { id: 'attacker', role: 'OWNER' } },
        origin: 'https://www.free4talk.com',
        source: null,
      }));
    });

    expect(result.current.me).toEqual({ id: '', role: '' });
  });
});
