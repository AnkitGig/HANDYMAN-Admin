import { io } from 'socket.io-client';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'https://node.aitechnotech.in/handyman/api/v1';

function resolveSocketConfig() {
  try {
    const parsed = new URL(API_BASE);
    const isLocalhost =
      parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    const prefix = parsed.pathname.replace(/\/api\/v\d+\/?$/i, '').replace(/\/+$/, '');
    const path = isLocalhost ? '/socket.io' : `${prefix || ''}/socket.io`;
    return {
      url: parsed.origin,
      path,
    };
  } catch {
    return {
      url: 'https://node.aitechnotech.in',
      path: '/handyman/socket.io',
    };
  }
}

let socketInstance = null;
let activeToken = null;

export function connectAdminSocket(token) {
  if (!token) return null;

  if (socketInstance && activeToken === token) {
    if (!socketInstance.connected) {
      socketInstance.connect();
    }
    return socketInstance;
  }

  disconnectAdminSocket();

  const { url, path } = resolveSocketConfig();
  activeToken = token;

  socketInstance = io(url, {
    path,
    auth: { token },
    query: { token },
    extraHeaders: { Authorization: `Bearer ${token}` },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 2000,
  });

  return socketInstance;
}

export function disconnectAdminSocket() {
  if (socketInstance) {
    socketInstance.removeAllListeners();
    socketInstance.disconnect();
    socketInstance = null;
  }
  activeToken = null;
}

export function getAdminSocket() {
  return socketInstance;
}
