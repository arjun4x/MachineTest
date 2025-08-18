// import React from 'react'

// function VideoPage() {
//   return (
//     <section className="call-layout">
//       <div className="stage">
//         <div className="grid" role="region" aria-label="Video grid">
//           <div className="participant">
//             <div className="badge">You — muted</div>
//             <video autoPlay muted playsInline poster="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='800'%3E%3Crect width='100%25' height='100%25' fill='%230b1020'/%3E%3Ctext x='50%25' y='50%25' fill='%236a7590' font-family='Inter' font-size='28' text-anchor='middle' dy='.3em'%3ELocal Stream%3C/text%3E%3C/svg%3E" />
//           </div>
//           <div className="participant">
//             <div className="badge">Aarav</div>
//             <video autoPlay playsInline poster="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='800'%3E%3Crect width='100%25' height='100%25' fill='%230b1020'/%3E%3Ctext x='50%25' y='50%25' fill='%236a7590' font-family='Inter' font-size='28' text-anchor='middle' dy='.3em'%3ERemote Stream%3C/text%3E%3C/svg%3E" />
//           </div>
//         </div>
//         <div className="controls" role="toolbar" aria-label="Call controls">
//           <button className="cbtn" title="Toggle microphone" aria-pressed="false">
//             <span className="icon" aria-hidden>
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1={12} y1={19} x2={12} y2={23} /><line x1={8} y1={23} x2={16} y2={23} /></svg>
//             </span>
//           </button>
//           <button className="cbtn" title="Toggle camera" aria-pressed="false">
//             <span className="icon" aria-hidden>
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M23 7l-7 5 7 5V7z" /><rect x={1} y={5} width={15} height={14} rx={2} ry={2} /></svg>
//             </span>
//           </button>
//           <button className="cbtn" title="Share screen">
//             <span className="icon" aria-hidden>
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x={2} y={3} width={20} height={14} rx={2} /><path d="M12 17v4m-4 0h8" /></svg>
//             </span>
//           </button>
//           <button className="cbtn" title="Open chat panel">
//             <span className="icon" aria-hidden>
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
//             </span>
//           </button>
//           <button className="cbtn leave" title="Leave call">Leave</button>
//         </div>
//       </div>
//       <aside className="chat">
//         <div className="card">
//           <div className="chat-header">
//             <div className="chat-title">Chat</div>
//             <div className="label">Room: <strong>8JZ-4M2</strong></div>
//           </div>
//           <div className="chat-body" aria-live="polite">
//             <div className="msg">
//               <div className="meta">Aarav • 10:21</div>
//               <div className="bubble">Hey! Can you hear me?</div>
//             </div>
//             <div className="msg me">
//               <div className="meta">You • 10:22</div>
//               <div className="bubble">Yep, loud and clear. Ship it! 🚀</div>
//             </div>
//           </div>
//           <div className="chat-input">
//             <input placeholder="Type a message…" aria-label="Type a message" />
//             <button className="btn" type="button" aria-label="Send message">Send</button>
//           </div>
//         </div>
//       </aside>
//     </section>
//   )
// }

// export default VideoPage

import React, { useEffect, useRef } from "react";
import { useVideoData } from "../../Context/AppContextHook"; // Custom hook from context

function VideoPage() {
  const { videoData } = useVideoData();
  debugger
  const localVideoRef = useRef(null);

  useEffect(() => {
    if (localVideoRef.current && videoData.stream) {
      localVideoRef.current.srcObject = videoData.stream;
    }
  }, [videoData.stream]);

  return (
    <section className="call-layout">
      <div className="stage">
        <div className="grid" role="region" aria-label="Video grid">
          
          {/* Local video */}
          {videoData.stream && (
            <div className="participant">
              <div className="badge">You</div>
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
              />
            </div>
          )}

          {/* Remote peers */}
          {videoData.peers.map((peer, idx) => (
            <PeerVideo key={idx} peer={peer} name={peer.name} />
          ))}

        </div>

        {/* Controls */}
        <div className="controls" role="toolbar" aria-label="Call controls">
          <button className="cbtn" title="Toggle microphone">🎤</button>
          <button className="cbtn" title="Toggle camera">📷</button>
          <button className="cbtn leave" title="Leave call">Leave</button>
        </div>
      </div>

      {/* Chat */}
      <aside className="chat">
        {/* You can keep your chat UI here */}
      </aside>
    </section>
  );
}

function PeerVideo({ peer, name }) {
  debugger
  const ref = useRef();

  useEffect(() => {

      if (ref.current) {
        ref.current.srcObject = peer.peer.streams[0]
      }
    
  }, [peer.peer.streams]);

  return (
    <div className="participant">
      <div className="badge">{name}</div>
      <video ref={ref} autoPlay playsInline />
    </div>
  );
}

export default VideoPage;