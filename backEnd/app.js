// const express = require('express');
// const http = require('http');
// const { Server } = require('socket.io');

// const app = express();
// const server = http.createServer(app);
// const io = new Server(server, { cors: { origin: "*" } });

// // Track rooms and users
// const rooms = {}; // { roomId: [{id, name}, ...] }

// io.on('connection', (socket) => {
//   console.log('User connected:', socket.id);

//   // Create a new room
//   socket.on('create-room', (userName, callback) => {
//     const roomId = Math.random().toString(36).substr(2, 6).toUpperCase();
//     rooms[roomId] = [{ id: socket.id, name: userName }];
//     socket.join(roomId);
//     console.log(`${userName} created room ${roomId}`);
//     if (callback) callback(roomId);
//   });

//   // Join existing room
//   socket.on('join-room', (roomId, userName, callback) => {
//     if (!rooms[roomId]) {
//       if (callback) callback({ error: 'Room does not exist' });
//       return;
//     }
//     if (rooms[roomId].length >= 2) {
//       if (callback) callback({ error: 'Room is full' });
//       return;
//     }

//     rooms[roomId].push({ id: socket.id, name: userName });
//     socket.join(roomId);
//     console.log(`${userName} joined room ${roomId}`);

//     // Notify the other user
//     socket.to(roomId).emit('user-joined', { id: socket.id, name: userName });

//     if (callback) callback({ success: true, roomId });
//   });

//   // Relay WebRTC signaling
//   socket.on('signal', (roomId, data) => {
//     socket.to(roomId).emit('signal', data);
//   });

//   // Chat messages
//   socket.on('chat-message', (roomId, message) => {
//     const user = findUserInRoom(roomId, socket.id);
//     if (user) {
//       io.to(roomId).emit('chat-message', { name: user.name, text: message, time: Date.now() });
//     }
//   });

//   // Mute/unmute, camera toggle, etc.
//   socket.on('user-action', (roomId, action) => {
//     socket.to(roomId).emit('user-action', { id: socket.id, action });
//   });

//   // Disconnect handler
//   socket.on('disconnect', () => {
//     console.log('User disconnected:', socket.id);
//     removeUserFromRooms(socket.id);
//   });
// });

// // Helper: find user in room
// function findUserInRoom(roomId, socketId) {
//   if (!rooms[roomId]) return null;
//   return rooms[roomId].find(u => u.id === socketId) || null;
// }

// // Helper: remove user from all rooms and clean empty ones
// function removeUserFromRooms(socketId) {
//   for (const roomId in rooms) {
//     const index = rooms[roomId].findIndex(u => u.id === socketId);
//     if (index !== -1) {
//       const [user] = rooms[roomId].splice(index, 1);
//       io.to(roomId).emit('user-left', { id: socketId, name: user.name });
//       if (rooms[roomId].length === 0) delete rooms[roomId];
//       break;
//     }
//   }
// }

// server.listen(3000, () => console.log('Server running on :3000'));



// const express = require('express');
// const http = require('http');
// const { Server } = require('socket.io');
// const { nanoid } = require('nanoid');

// const app = express();
// const server = http.createServer(app);
// const io = new Server(server, { cors: { origin: '*' } });

// // Room data structure: Map<roomId, Map<socketId, {name}>>
// const rooms = new Map();

// io.on('connection', (socket) => {
//   console.log('User connected:', socket.id);

//   socket.on('create-room', (userName, callback) => {
//     const roomId = nanoid(6).toUpperCase();
//     rooms.set(roomId, new Map([[socket.id, { name: userName }]]));
//     socket.join(roomId);
//     console.log(`${userName} created room ${roomId}`);
//     callback?.(roomId);
//   });

//   socket.on('join-room', (roomId, userName, callback) => {
//     const room = rooms.get(roomId);

//     if (!room) {
//       return callback?.({ error: 'Room does not exist' });
//     }
//     if (room.size >= 2) {
//       return callback?.({ error: 'Room is full' });
//     }

//     room.set(socket.id, { name: userName });
//     socket.join(roomId);

//     socket.to(roomId).emit('user-joined', { id: socket.id, name: userName });
//     callback?.({ success: true, roomId });
//   });

//   socket.on('signal', (roomId, data) => {
//     socket.to(roomId).emit('signal', data);
//   });

//   socket.on('chat-message', (roomId, message) => {
//     const user = rooms.get(roomId)?.get(socket.id);
//     if (user) {
//       io.to(roomId).emit('chat-message', {
//         name: user.name,
//         text: message,
//         time: Date.now(),
//       });
//     }
//   });

//   socket.on('user-action', (roomId, action) => {
//     socket.to(roomId).emit('user-action', { id: socket.id, action });
//   });

//   socket.on('disconnect', () => {
//     console.log('User disconnected:', socket.id);
//     removeUserFromRooms(socket.id);
//   });
// });

// // Helper function
// function removeUserFromRooms(socketId) {
//   for (const [roomId, room] of rooms) {
//     if (room.has(socketId)) {
//       const { name } = room.get(socketId);
//       room.delete(socketId);
//       io.to(roomId).emit('user-left', { id: socketId, name });
//       if (room.size === 0) {
//         rooms.delete(roomId);
//       }
//       break;
//     }
//   }
// }

// server.listen(3000, () => console.log('Server running on :3000'));


// const express = require('express');
// const http = require('http');
// const { Server } = require('socket.io');
// const { nanoid } = require('nanoid');

// const app = express();
// const server = http.createServer(app);
// const io = new Server(server, { cors: { origin: '*' } });

// // Room data: Map<roomId, Map<socketId, { name }>>
// const rooms = new Map();

// io.on('connection', (socket) => {
//   console.log('User connected:', socket.id);

//   // Create a new room
//   // socket.on('create-room', (userName, callback) => {

//   //   const roomId = nanoid(6).toUpperCase();
//   //   rooms.set(roomId, new Map([[socket.id, { name: userName }]]));
//   //   socket.join(roomId);
//   //   console.log(`${userName} created room ${roomId}`);
//   //   callback?.(roomId);
//   // });
//   socket.on('create-room', ({ roomId, name }, callback) => {
//     console.log(roomId,name);
//   const newRoomId = roomId || nanoid(6).toUpperCase();
//   rooms.set(newRoomId, new Map([[socket.id, { name }]]));
//   socket.join(newRoomId);
//   console.log(`${name} created room ${newRoomId}`);
//   callback?.(newRoomId);
// });

//   // Join an existing room
//   socket.on('join-room', (roomId, userName, callback) => {

//     const room = rooms.get(roomId);
// // console.log("join Room",existingUsers,userName);
//     if (!room) {
//       return callback?.({ error: 'Room does not exist' });
//     }
//     if (room.size >= 6) {
//       return callback?.({ error: 'Room is full' }); // Limit to 6 participants
//     }

//     room.set(socket.id, { name: userName });
//     socket.join(roomId);

//     // Send existing users to the new user
//     const existingUsers = Array.from(room.keys()).filter(id => id !== socket.id);
//     socket.emit('all-users', existingUsers);
// console.log("join Room",existingUsers,userName);
//     // Notify others about the new user
//     socket.to(roomId).emit('user-joined', { id: socket.id, name: userName });

//     callback?.({ success: true, roomId });
//   });

//   // Handle signaling data
//   socket.on('sending-signal', ({ userToSignal, callerID, signal }) => {
//     io.to(userToSignal).emit('user-joined', { signal, callerID });
//   });

//   socket.on('returning-signal', ({ signal, callerID }) => {
//     io.to(callerID).emit('receiving-returned-signal', { signal, id: socket.id });
//   });

//   // Chat messages
//   socket.on('chat-message', (roomId, message) => {
//     const user = rooms.get(roomId)?.get(socket.id);
//     if (user) {
//       io.to(roomId).emit('chat-message', {
//         name: user.name,
//         text: message,
//         time: Date.now(),
//       });
//     }
//   });

//   // Handle mic/camera toggles
//   socket.on('user-action', (roomId, action) => {
//     socket.to(roomId).emit('user-action', { id: socket.id, action });
//   });

//   // Disconnect handling
//   socket.on('disconnect', () => {
//     console.log('User disconnected:', socket.id);
//     removeUserFromRooms(socket.id);
//   });
// });

// // Helper: Remove user from rooms
// function removeUserFromRooms(socketId) {
//   for (const [roomId, room] of rooms) {
//     if (room.has(socketId)) {
//       const { name } = room.get(socketId);
//       room.delete(socketId);
//       io.to(roomId).emit('user-left', { id: socketId, name });
//       if (room.size === 0) {
//         rooms.delete(roomId);
//       }
//       break;
//     }
//   }
// }

// server.listen(3000, () => console.log('Server running on :3000'));


// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { nanoid } = require('nanoid');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// Room data: Map<roomId, Map<socketId, { name }>>
const rooms = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Create room: client sends { roomId?, name }; server returns final roomId via callback
  socket.on('create-room', ({ roomId, name }, callback) => {
    const newRoomId = (roomId && roomId.trim()) || nanoid(6).toUpperCase();
    rooms.set(newRoomId, new Map([[socket.id, { name }]]));
    socket.join(newRoomId);
    console.log(`${name} created room ${newRoomId}`);
    callback?.(newRoomId);
  });

  // Join room: client sends { roomId, name }
  socket.on('join-room', ({ roomId, name }, callback) => {
    const room = rooms.get(roomId);
    if (!room) return callback?.({ error: 'Room does not exist' });
    if (room.size >= 6) return callback?.({ error: 'Room is full' });

    room.set(socket.id, { name });
    socket.join(roomId);

    // Send existing users to the new user (for offers)
    const existingUsers = Array.from(room.entries())
      .filter(([id]) => id !== socket.id)
      .map(([id, user]) => ({ socketId: id, name: user.name }));
    socket.emit('all-users', existingUsers);

    // Notify others in the room that a new user joined (for UI/redirect)
    socket.to(roomId).emit('user-joined', { socketId: socket.id, name });

    callback?.({ success: true, roomId });
  });

  // WebRTC signaling: new user (caller) -> existing user (callee)
  socket.on('sending-signal', ({ userToSignal, callerID, signal }) => {
    io.to(userToSignal).emit('receiving-signal', { signal, callerID });
  });

  // WebRTC signaling: existing user (callee) -> new user (caller)
  socket.on('returning-signal', ({ signal, callerID }) => {
    io.to(callerID).emit('receiving-returned-signal', { signal, id: socket.id });
  });

  // Chat messages (optional)
  socket.on('chat-message', (roomId, message) => {
    const user = rooms.get(roomId)?.get(socket.id);
    if (user) {
      io.to(roomId).emit('chat-message', {
        name: user.name,
        text: message,
        time: Date.now(),
      });
    }
  });

  // Mic/cam toggles (optional)
  socket.on('user-action', (roomId, action) => {
    socket.to(roomId).emit('user-action', { id: socket.id, action });
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    removeUserFromRooms(socket.id);
  });
});

// Helper: remove user from rooms and notify others
function removeUserFromRooms(socketId) {
  for (const [roomId, room] of rooms) {
    if (room.has(socketId)) {
      const { name } = room.get(socketId);
      room.delete(socketId);
      io.to(roomId).emit('user-left', { id: socketId, name });
      if (room.size === 0) rooms.delete(roomId);
      break;
    }
  }
}

server.listen(3000, () => console.log('Server running on :3000'));
