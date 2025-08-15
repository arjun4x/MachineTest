
// Form.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import socket from '../../../socket';

function Form() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: { name: '', room: '' },
  });

  const navigate = useNavigate();

  const onCreateRoom = (data) => {
    // Always ask server for the final roomId (it may generate one)
    socket.emit('create-room', { roomId: data.room, name: data.name }, (newRoomId) => {
      if (!newRoomId) {
        alert('Failed to create room.');
        return;
      }
      navigate(`/room/${newRoomId}?name=${encodeURIComponent(data.name)}`);
    });
  };

  const onJoinRoom = (data) => {
    if (!data.room.trim()) {
      setError('room', { type: 'required', message: 'Room ID is required' });
      return;
    }
    socket.emit('join-room', { roomId: data.room, name: data.name }, (res) => {
      if (res?.error) {
        alert(res.error);
      } else {
        navigate(`/room/${res.roomId}?name=${encodeURIComponent(data.name)}`);
      }
    });
  };

  return (
    <div className="hero card">
      <h1>One-to-One Video Calls, done right.</h1>
      <p>Create a room or join one by ID. This is a static HTML+CSS mock tailored for your WebRTC app wiring.</p>

      <form className="form" aria-label="Room management form">
        <div className="field">
          <label className="label" htmlFor="name">Your name</label>
          <input
            id="name"
            className="input"
            placeholder="e.g. Priya Sharma"
            {...register('name', { required: 'Name is required' })}
          />
          {errors.name && <p className="error">{errors.name.message}</p>}
        </div>

        <div className="field">
          <label className="label" htmlFor="room">Room ID</label>
          <input
            id="room"
            className="input"
            placeholder="e.g. 8JZ-4M2 (optional when creating)"
            {...register('room')}
          />
          {errors.room && <p className="error">{errors.room.message}</p>}
        </div>

        <div className="actions">
          <button
            type="button"
            className="btn"
            aria-label="Create room"
            onClick={handleSubmit(onCreateRoom)}
          >
            <span className="icon" aria-hidden>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14" /></svg>
            </span>
            Create new room
          </button>

          <button
            type="button"
            className="btn secondary"
            aria-label="Join room"
            onClick={handleSubmit(onJoinRoom)}
          >
            Join existing room
          </button>
        </div>

        <p className="note">Hook these buttons to your Socket.io/WebRTC signaling to create or join rooms.</p>
      </form>
    </div>
  );
}

export default Form;
