//we can also use derefrencing 

const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
//const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

//app.use(express.static(path.join(__dirname, 'public')));



app.use(express.static(__dirname));

io.on('connection', socket => {
  console.log('New client connected');

socket.on('join',  room=> {
socket.join(room);
const clients = io.sockets.adapter.rooms.get(room);
const numClients = clients ? clients.size : 0;

//clients is a set with unique socket id's
//.size ye set ke andr kitne items h ye btata h 

//Agar room exist karta hai → clients.size
//  deta hai number of clients


//Agar room abhi bana hi nahi → 
// clients undefined hoga.





console.log(`Client joined room ${room}, total: ${numClients}`);
socket.emit('joined', { room, numClients });










if (numClients === 2) {
io.to(room).emit('ready');
    }
  });







  socket.on('offer', (data) => {
    socket.to(data.room).emit('offer', data.offer);
  });








  socket.on('answer', (data) => {
    socket.to(data.room).emit('answer', data.answer);
  });








  socket.on('ice-candidate', (data) => {
    socket.to(data.room).emit('ice-candidate', data.candidate);
  });







  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});







const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});






