import React, { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import socket from '../../socket';
import Peer from 'simple-peer';
import { useVideoData } from "../../Context/AppContextHook";

export default function CreateRoom() {
  const { roomId } = useParams();
  const [searchParams] = useSearchParams();
  const name = searchParams.get('name');
  const navigate = useNavigate();
  const peersRef = useRef({});
  const localStreamRef = useRef(null);
  const videoRef = useRef(null);

  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);

  const hasNavigatedRef = useRef(false);
  const { setVideoData,videoData } = useVideoData();

  // queue for users if stream not ready
  // const pendingUsersRef = useRef([]);

useEffect(() => {
  let isMounted = true;
debugger
  navigator.mediaDevices.getUserMedia({ video: true, audio: true })
    .then((localStream) => {
      if (!isMounted) return;
      debugger
      localStreamRef.current = localStream;

      if (videoRef.current) videoRef.current.srcObject = localStream;
            // Set current user info in videoData
      setVideoData({
        stream: localStreamRef.current,
        peers: [{ id: socket.id, name, stream: localStreamRef.current }],
      });




        socket.on('all-users', (users) => {
          debugger
        const peers = users.map(user => {
          const peer = createPeer(user.socketId, socket.id, localStreamRef.current, user.name);
          peersRef.current[user.socketId] = { peer, name: user.name };
          return { id: user.socketId, name: user.name, peer };
        });

        setVideoData(prev => ({
          ...prev,
          peers: [{ id: socket.id, name, stream: localStreamRef.current }, ...peers]
        }));
      });

  
            socket.on('receiving-signal', ({ signal, callerID, name }) => {
              debugger
        if (!peersRef.current[callerID]) {
          const peer = addPeer(signal, callerID, localStreamRef.current, name);
          peersRef.current[callerID] = { peer, name };

          setVideoData(prev => ({
            ...prev,
            peers: [...prev.peers, { id: callerID, name, peer }]
          }));
        }
      });



  

        socket.on('receiving-returned-signal', ({ signal, id }) => {
        const peer = peersRef.current[id];
        if (peer) peer.signal(signal);
      });

      socket.on('user-joined', ({ socketId: newUserId, name: newUserName }) => {
        debugger
        const peer = createPeer(newUserId, socket.id, localStreamRef.current, newUserName);
        peersRef.current[newUserId] = { peer, name: newUserName };

        setVideoData(prev => ({
          ...prev,
          peers: [...prev.peers, { id: newUserId, name: newUserName, peer }]
        }));

        if (!hasNavigatedRef.current) {
          hasNavigatedRef.current = true;
          navigateToVideo(Object.values(peersRef.current));
        }
      });

      // 2. Now emit join-room
      socket.emit('join-room', { roomId, name }, (res) => {
        if (res?.error) {
          alert(res.error);
        }
      });

    })
    .catch((err) => {
      console.error('getUserMedia error:', err);
      alert('Could not access camera/microphone.');
    });

  return () => {
    isMounted = false;
    socket.off('all-users');
    socket.off('receiving-signal');
    socket.off('receiving-returned-signal');
    socket.off('user-joined');
  };
}, [roomId, name, navigate]);


// useEffect(() => {
//   let isMounted = true;

//   const startStream = async () => {
//     try {
//       // 1. Get the main local stream only once
//       const localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
//       if (!isMounted) return;

//       localStreamRef.current = localStream;

//       // 2. Attach main stream to local video element
//       if (videoRef.current) videoRef.current.srcObject = localStream;

//       // 3. Initialize your own peer in videoData
//       setVideoData({
//         stream: localStream,
//         peers: [{ id: socket.id, name, stream: localStream }],
//       });

//       // 4. Handle all existing users
//       socket.on('all-users', (users) => {
//         const peers = users.map(user => {
//           // Clone the local stream for each new peer
//           const clonedStream = localStream.clone();
//           const peer = createPeer(user.socketId, socket.id, clonedStream, user.name);
//           peersRef.current[user.socketId] = { peer, name: user.name };
//           return { id: user.socketId, name: user.name, peer, stream: clonedStream };
//         });

//         setVideoData(prev => ({
//           ...prev,
//           peers: [{ id: socket.id, name, stream: localStream }, ...peers],
//         }));
//       });

//       // 5. Receiving signals from new peers
//       socket.on('receiving-signal', ({ signal, callerID, name }) => {
//         if (!peersRef.current[callerID]) {
//           const clonedStream = localStream.clone(); // clone for this peer
//           const peer = addPeer(signal, callerID, clonedStream, name);
//           peersRef.current[callerID] = { peer, name };

//           setVideoData(prev => ({
//             ...prev,
//             peers: [...prev.peers, { id: callerID, name, peer, stream: clonedStream }],
//           }));
//         }
//       });

//       socket.on('receiving-returned-signal', ({ signal, id }) => {
//         const peer = peersRef.current[id];
//         if (peer) peer.signal(signal);
//       });

//       // 6. When a new user joins
//       socket.on('user-joined', ({ socketId: newUserId, name: newUserName }) => {
//         const clonedStream = localStream.clone(); // clone for new user
//         const peer = createPeer(newUserId, socket.id, clonedStream, newUserName);
//         peersRef.current[newUserId] = { peer, name: newUserName };

//         setVideoData(prev => ({
//           ...prev,
//           peers: [...prev.peers, { id: newUserId, name: newUserName, peer, stream: clonedStream }],
//         }));

//         if (!hasNavigatedRef.current) {
//           hasNavigatedRef.current = true;
//           navigateToVideo(Object.values(peersRef.current));
//         }
//       });

//       // 7. Join the room
//       socket.emit('join-room', { roomId, name }, (res) => {
//         if (res?.error) alert(res.error);
//       });

//     } catch (err) {

//       console.error('getUserMedia error:', err);
//       alert('Could not access camera/microphone.');
      
//     }
//   };

//   startStream();

//   return () => {
//     isMounted = false;

//     // Stop all tracks on cleanup
//     if (localStreamRef.current) {
//       localStreamRef.current.getTracks().forEach(track => track.stop());
//     }

//     socket.off('all-users');
//     socket.off('receiving-signal');
//     socket.off('receiving-returned-signal');
//     socket.off('user-joined');
//   };
// }, [roomId, name, navigate]);






  function navigateToVideo(currentPeers) {
    setVideoData({
      stream: localStreamRef.current,
      peers: currentPeers
    });

    navigate(`/video/${roomId}?name=${encodeURIComponent(name)}`, {
      replace: true,
    });
  }

function addPeer(incomingSignal, callerID, stream, peerName) {
  debugger
  const peer = new Peer({
    initiator: false,
    trickle: false,
    stream,
  });

  peer.on('signal', (signal) => {
    socket.emit('returning-signal', { signal, callerID });
  });

  peer.on('stream', (remoteStream) => {
    peersRef.current[callerID] = { peer, name: peerName, stream: remoteStream };
    setVideoData({
      stream: localStreamRef.current,
      peers: Object.values(peersRef.current),
    });
  });

  peer.signal(incomingSignal);
  return peer;
}

function createPeer(userToSignal, callerID, stream, peerName) {
  debugger
  const peer = new Peer({
    initiator: true,
    trickle: false,
    stream,
  });

  peer.on('signal', (signal) => {
    socket.emit('sending-signal', { userToSignal, callerID, signal });
  });


    // Listen for remote tracks

  

  peer.on('stream', (remoteStream) => {
    debugger
    peersRef.current[userToSignal] = { peer, name: peerName, stream: remoteStream };
    setVideoData({
      stream: localStreamRef.current,
      peers: Object.values(peersRef.current),
    });
  });

  

  return peer;
}

  const toggleVideo = () => {
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      setVideoEnabled(track.enabled);
    }
  };

  const toggleAudio = () => {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      setAudioEnabled(track.enabled);
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <h1>Room: {roomId}</h1>
      <p>Welcome, {name}</p>
      <p>Waiting for the team to join…</p>

      <div className="participant">
        <video
          autoPlay
          ref={videoRef}
          playsInline
          muted
          style={{
            width: '80%',
            maxWidth: '900px',
            background: '#000',
            height: 'auto',
            borderRadius: '8px',
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '15px' }}>
        <button onClick={toggleVideo}>
          {videoEnabled ? '📷 Video On' : '🚫 Video Off'}
        </button>
        <button onClick={toggleAudio}>
          {audioEnabled ? '🎤 Audio On' : '🔇 Audio Off'}
        </button>
      </div>
    </div>
  );
}
