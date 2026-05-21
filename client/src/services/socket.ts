// // src/services/socket.ts

// import { io } from 'socket.io-client';

// export const socket = io('http://localhost:5000/realtime', {
//   transports: ['websocket'],
//   autoConnect: false,
// });

import { io } from 'socket.io-client';

export const socket = io('http://localhost:5000/realtime', {
  autoConnect: false,

  // Tạm thời bỏ websocket-only để Socket.IO tự fallback
  transports: ['polling', 'websocket'],
});