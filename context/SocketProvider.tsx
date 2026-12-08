'use client';

import { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useUserContext } from "./UserProvider";

const SocketContext = createContext<{
    socket: Socket | null
}>({
    socket: null
});

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || (process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/?$/, '') : undefined);

const socketConnection = io(SOCKET_URL, {
    transports: ['websocket'],
    autoConnect: false,
    withCredentials: true,
});

export function useSocketContext () {
    const ctx = useContext(SocketContext);
    return ctx;
}

export default function SocketProvider({ children }: { children: React.ReactNode }) {
    const [socket] = useState<Socket>(socketConnection);

    // contexto de usuario
    const userCtx = useUserContext();

    const data = {
        socket
    }

    useEffect(() => {
        // Mandar una señal de que el usuario esta en linea
        if (!socket.connected) {
            socket.connect();
        }

        // Identity is derived from authenticated cookie/token on server.
        void userCtx.user;
        
    }, [socket, userCtx.user]);

    return (
        <SocketContext.Provider value={data}>
            {children}
        </SocketContext.Provider>
    )
}