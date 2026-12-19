import { useEffect, useState, useCallback, useRef } from 'react';

const PARENT_ORIGIN =
  window.location.href.indexOf('http://localhost:3456/') === 0
    ? 'http://localhost:6969'
    : 'https://www.free4talk.com';

export const ROLE = { OWNER: 'OWNER', GUEST: 'GUEST' };
export const DISPLAY_MODE = { NORMAL: 'NORMAL', MINIMIZED: 'MINIMIZED' };

export function useFree4Talk() {
  const [me, setMe] = useState({ id: '', role: '' });
  const [participantList, setParticipantList] = useState([]);
  const [displayMode, setDisplayMode] = useState(DISPLAY_MODE.NORMAL);
  const [isReady, setIsReady] = useState(false);
  const listeners = useRef({});

  const send = useCallback(
    (data) => {
      window.parent.postMessage(data, PARENT_ORIGIN);
    },
    []
  );

  const sendReady = useCallback(() => {
    send({ cmd: 'READY' });
  }, [send]);

  const sendMessage = useCallback(
    (to, data, { protocol = 'TCP' } = {}) => {
      send({
        cmd: 'MESSAGE',
        protocol,
        to: Array.isArray(to) ? to.join('|') : to,
        data,
      });
    },
    [send]
  );

  const on = useCallback((eventName, handler) => {
    if (!listeners.current[eventName]) {
      listeners.current[eventName] = new Set();
    }
    listeners.current[eventName].add(handler);
    return () => listeners.current[eventName]?.delete(handler);
  }, []);

  const off = useCallback((eventName, handler) => {
    if (handler) {
      listeners.current[eventName]?.delete(handler);
    } else {
      listeners.current[eventName]?.clear();
    }
  }, []);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.source !== window.parent) return;
      if (event.origin !== PARENT_ORIGIN) return;
      const message = event.data;
      if (!message || typeof message !== 'object') return;

      const { cmd, from, data } = message;

      switch (cmd) {
        case 'ME': {
          setMe({ id: data.id, role: data.role });
          listeners.current['me']?.forEach((h) => h({ from, data }));
          break;
        }
        case 'PARTICIPANT_LIST': {
          setParticipantList(data);
          listeners.current['participant-list']?.forEach((h) =>
            h({ from, data })
          );
          break;
        }
        case 'DISPLAY_MODE': {
          setDisplayMode(data);
          listeners.current['display-mode']?.forEach((h) =>
            h({ from, data })
          );
          break;
        }
        case 'READY': {
          setIsReady(true);
          listeners.current['ready']?.forEach((h) => h({ from, data }));
          break;
        }
        case 'MESSAGE': {
          listeners.current['message']?.forEach((h) => h({ from, data }));
          break;
        }
        default:
          break;
      }
    };

    window.addEventListener('message', handleMessage);
    sendReady();

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [sendReady]);

  return {
    me,
    participantList,
    displayMode,
    isReady,
    sendMessage,
    on,
    off,
    ROLE,
    DISPLAY_MODE,
  };
}
