import { createContext, useContext } from "react";

const SessionActivityContext = createContext<() => void>(() => {});

export const SessionActivityProvider = SessionActivityContext.Provider;

export function useSessionActivity() {
  return useContext(SessionActivityContext);
}
