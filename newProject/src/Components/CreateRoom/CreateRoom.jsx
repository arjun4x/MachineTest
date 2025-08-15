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
  const { setVideoData } = useVideoData();

  // queue for users if stream not ready
  const pendingUsersRef = useRef([]);

useEffect(() => {
  let isMounted = true;

  navigator.mediaDevices.getUserMedia({ video: true, audio: true })
    .then((localStream) => {
      if (!isMounted) return;

      localStreamRef.current = localStream;
      if (videoRef.current) videoRef.current.srcObject = localStream;

      // 1. Attach all socket listeners BEFORE emitting join-room
      socket.on('all-users', (users) => {
        console.log("All users:", users); // check users array
        users.forEach(user => {
          const peer = createPeer(user.socketId, socket.id, localStreamRef.current, user.name);
          peersRef.current[user.socketId] = { peer, name: user.name };
        });
        setVideoData({
          stream: localStreamRef.current,
          peers: Object.values(peersRef.current),
        });
      });

      socket.on('receiving-signal', ({ signal, callerID, name }) => {
        if (!peersRef.current[callerID]) {
          const peer = addPeer(signal, callerID, localStreamRef.current, name);
          peersRef.current[callerID] = { peer, name };
        }
      });

      socket.on('receiving-returned-signal', ({ signal, id }) => {
        const peer = peersRef.current[id];
        if (peer) peer.signal(signal);
      });

      socket.on('user-joined', ({ socketId: newUserId }) => {
        if (localStreamRef.current) {
          const peer = createPeer(newUserId, socket.id, localStreamRef.current);
          peersRef.current[newUserId] = { peer };
          setVideoData({
            stream: localStreamRef.current,
            peers: Object.values(peersRef.current),
          });
        } else {
          pendingUsersRef.current.push({ socketId: newUserId });
        }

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
  const peer = new Peer({
    initiator: true,
    trickle: false,
    stream,
  });

  peer.on('signal', (signal) => {
    socket.emit('sending-signal', { userToSignal, callerID, signal });
  });

  peer.on('stream', (remoteStream) => {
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
