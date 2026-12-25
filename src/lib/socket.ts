import { io, Socket } from "socket.io-client";

// const SOCKET_URL = "http://13.238.237.114"; 
const SOCKET_URL = "https://api.un4seenworld.com";

let socket: Socket | null = null;
let currentToken: string | null = null;

/**
 * Returns a singleton socket.io-client instance connected with the given admin JWT token.
 * Re-creates the connection if the token changes.
 */
export const getSocket = (token: string): Socket => {
  if (socket && currentToken === token) {
    return socket;
  }

  // Disconnect the old socket if token changed
  if (socket) {
    socket.disconnect();
    socket = null;
  }

  currentToken = token;

  socket = io(SOCKET_URL, {
    query: { token },
    transports: ["websocket"],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
  });

  return socket;
};

/**
 * Disconnects and clears the socket instance (call on logout).
 */
export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
    currentToken = null;
  }
};
