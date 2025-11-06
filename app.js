//client side javascript



const socket = io();

//using dom manipulation 
const localVideo = document.getElementById('localVideo');
const remoteVideo = document.getElementById('remoteVideo');
const joinBtn = document.getElementById('joinBtn');
const roomInput = document.getElementById('roomInput');

let localStream;
let peerConnection;
let room;
let isInitiator = false;
let joined = false;

const config = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
};

joinBtn.onclick = async () => {
  if (joined)
     return;
  room = roomInput.value.trim();
  if (!room)
     return alert('Enter a room name!');
  socket.emit('join', room);
  joined = true;
  joinBtn.disabled = true;
  roomInput.disabled = true;
};

socket.on('joined', async ({ room, numClients }) => {
  console.log(`Joined room ${room}, total clients: ${numClients}`);
  await startMedia();
  if (numClients === 1)
     isInitiator = true; // first one is caller
});

socket.on('ready', async () => {
  console.log('Room is ready, checking initiator...');
  if (isInitiator) {
    console.log('Creating offer...');
    await makeCall();
  } else {
    console.log('Waiting for offer...');
  }
});

socket.on('offer', async (offer) => {
  console.log('Received offer');
  if (!peerConnection) await createPeerConnection();
  await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
  const answer = await peerConnection.createAnswer();
  await peerConnection.setLocalDescription(answer);
  socket.emit('answer', { room, answer });
});

socket.on('answer', async (answer) => {
  console.log('Received answer');
  await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
});

socket.on('ice-candidate', async (candidate) => {
  if (!peerConnection) return;
  try {
    await peerConnection.addIceCandidate(candidate);
  } catch (err) {
    console.error('Error adding ICE candidate:', err);
  }
});

async function startMedia() {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localVideo.srcObject = localStream;
  } catch (err) {
    console.error('Error accessing media devices:', err);
    alert('Could not access camera/microphone.');
  }
}

async function createPeerConnection() {
  peerConnection = new RTCPeerConnection(config);

  localStream.getTracks().forEach(track => peerConnection.addTrack(track, localStream));

  peerConnection.ontrack = event => {
    console.log('Remote track received');
    remoteVideo.srcObject = event.streams[0];
  };

  peerConnection.onicecandidate = event => {
    if (event.candidate) {
      socket.emit('ice-candidate', { room, candidate: event.candidate });
    }
  };

  peerConnection.oniceconnectionstatechange = () => {
    console.log('ICE State:', peerConnection.iceConnectionState);
  };
}

async function makeCall() {
  await createPeerConnection();
  const offer = await peerConnection.createOffer();
  await peerConnection.setLocalDescription(offer);
  socket.emit('offer', { room, offer });
}
