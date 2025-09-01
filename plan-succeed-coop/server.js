// server.js – Express + Socket.IO para edición cooperativa en tiempo real
socket.data.roomId = roomId;
socket.data.name = name;


if (!rooms[roomId]) rooms[roomId] = { state: {}, users: {} };
rooms[roomId].users[socket.id] = { name };


// Enviar estado actual al que entra
socket.emit('room_state', rooms[roomId].state);


// Presencia
const count = Object.keys(rooms[roomId].users).length;
io.to(roomId).emit('room_presence', {
count,
names: Object.values(rooms[roomId].users).map((u) => u.name),
});
});


socket.on('update_content', ({ id, html }) => {
const roomId = socket.data.roomId;
if (!roomId) return;
rooms[roomId].state[id] = { t: 'html', v: html };
socket.to(roomId).emit('update_content', { id, html });
});


socket.on('update_circle', ({ id, completed }) => {
const roomId = socket.data.roomId;
if (!roomId) return;
const v = !!completed;
rooms[roomId].state[id] = { t: 'circle', v };
socket.to(roomId).emit('update_circle', { id, completed: v });
});


socket.on('clear_week', ({ ids }) => {
const roomId = socket.data.roomId;
if (!roomId) return;
if (Array.isArray(ids)) {
ids.forEach((id) => {
rooms[roomId].state[id] = { t: 'html', v: '' };
});
}
socket.to(roomId).emit('clear_week', { ids });
});


socket.on('restore_week', (map) => {
const roomId = socket.data.roomId;
if (!roomId) return;
if (map && typeof map === 'object') {
Object.entries(map).forEach(([id, html]) => {
rooms[roomId].state[id] = { t: 'html', v: html };
});
}
socket.to(roomId).emit('restore_week', map);
});


socket.on('disconnect', () => {
const roomId = socket.data.roomId;
if (!roomId || !rooms[roomId]) return;
delete rooms[roomId].users[socket.id];


const count = Object.keys(rooms[roomId].users).length;
io.to(roomId).emit('room_presence', {
count,
names: Object.values(rooms[roomId].users).map((u) => u.name),
});
});
});


const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
console.log('Servidor corriendo en http://localhost:' + PORT);
});