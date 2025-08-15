// AppContext.js
import { createContext, useState } from "react";

const AppContext = createContext();

export function AppContextProvider({ children }) {
  const [videoData, setVideoData] = useState({
    stream: null,
    peers: []
  });

  return (
    <AppContext.Provider value={{ videoData, setVideoData }}>
      {children}
    </AppContext.Provider>
  );
}

export  {AppContext};