import { useEffect } from "react";
import { socket } from "../services/socket";

export function SocketProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    socket.connect();

    socket.on("connect", () => {
      console.log("SOCKET CONNECTED IN SOCKETPROVIDER:", socket.id);
    });

    socket.on("disconnect", (reason) => {
      console.log("SOCKET DISCONNECTED IN SOCKETPROVIDER:", reason);
    });

    socket.on("connect_error", (err) => {
      console.error("SOCKET ERROR IN SOCKETPROVIDER:", err.message);
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("connect_error");
      socket.disconnect();
    };
  }, []);

  return <>{children}</>;
}
