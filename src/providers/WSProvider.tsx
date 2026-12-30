import { ReactNode, useEffect, useMemo, useState } from "react";
import socketIOClient from "socket.io-client";
import IoSocketContext from "../contexts/IoSocketContext";

type IoSocketProviderProps = {
    children: ReactNode;
};

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:3100";

function WSProvider({ children }: IoSocketProviderProps) {
    // Une seule connexion, gardée tant que l'utilisateur reste dans l'espace connecté
    const [socket] = useState(() =>
        socketIOClient(`${backendUrl}/events`, {
            autoConnect: false,
            extraHeaders: { Authorization: `Bearer ${localStorage.getItem("accessToken")}` },
        })
    );

    useEffect(() => {
        socket.connect();
        return () => {
            socket.disconnect();
        };
    }, [socket]);

    const value = useMemo(() => ({ socket }), [socket]);

    return (
        <IoSocketContext.Provider value={value}>
            {children}
        </IoSocketContext.Provider>
    );
}

export default WSProvider;
