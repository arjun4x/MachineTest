import { useContext } from "react";
import { AppContext } from "../Context/AppContext";

export function useVideoData() {
  return useContext(AppContext);
}