

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './Components/HomePage/HomePage';
import CreateRoom from './Components/CreateRoom/CreateRoom';
import VideoPage from './Components/VIdeoPage/VideoPage';
import { AppContextProvider } from "./Context/AppContext";


export default function App() {
  return (
    <AppContextProvider>
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/room/:roomId" element={<CreateRoom />} />
        <Route path="/video/:roomId" element={<VideoPage />} />
      </Routes>
    </Router>
    </AppContextProvider>
  );
}