import { useEffect, useState } from "react";
import { Conversation } from "../chat.types";
import { useSocketContext } from "@/context/SocketProvider";
import { messagingApi } from "../services/messagingApi";

export const useConversations = () => {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    
    // Estados centralizados
    const [onlineUsers, setOnlineUsers] = useState<Set<number>>(new Set());
    const [typingStatus, setTypingStatus] = useState<Record<number, boolean>>({});

    const { socket } = useSocketContext();

    // 1. Carga inicial
    useEffect(() => {
        const fetchConversations = async () => {
            try {
                const data = await messagingApi.getConversations();
                setConversations(data);
            } catch (error) {
                console.error('Error al cargar conversaciones', error);
            } finally {
                setLoading(false);
            }
        };
        fetchConversations();
    }, []);

    // 2. Lógica centralizada de Sockets
    useEffect(() => {
        if (!socket) return;

        // --- Gestión de Presencia ---
        const handleContactsOnline = ({ contacts }: { contacts: number[] }) => {
            setOnlineUsers(new Set(contacts));
        };

        const handleContactOnline = ({ userId }: { userId: number }) => {
            setOnlineUsers(prev => new Set(prev).add(userId));
        };

        const handleContactOffline = ({ userId }: { userId: number }) => {
            setOnlineUsers(prev => {
                const next = new Set(prev);
                next.delete(userId);
                return next;
            });
        };

        // --- Gestión de Escritura ---
        const handleTypingUpdate = (payload: { conversation_id?: number; conversationId?: number; is_typing?: boolean }) => {
            const id = payload.conversation_id ?? payload.conversationId;
            if (id == null) return;
            setTypingStatus(prev => ({ ...prev, [id]: !!payload.is_typing }));
        };
        const handleTyping = ({ conversationId: id }: { conversationId: number }) => setTypingStatus(prev => ({ ...prev, [id]: true }));
        const handleStopTyping = ({ conversationId: id }: { conversationId: number }) => setTypingStatus(prev => ({ ...prev, [id]: false }));

        // --- Gestión de Mensajes (Actualización de lista) ---
        const handleNewMessage = (payload: { conversationId?: number; conversation_id?: number; message?: { content: string; date?: string; created_at?: string } }) => {
            const id = payload.conversationId ?? payload.conversation_id;
            const message = payload.message;
            if (id == null || !message) return;
            const content = message.content;
            const date = message.date || message.created_at || new Date().toISOString();
            setTypingStatus(prev => ({ ...prev, [id]: false }));
            setConversations(prev => {
                const index = prev.findIndex(c => c.id === id);
                if (index === -1) return prev;
                const updated = { ...prev[index], lastMessage: { content }, updated_at: date };
                const filtered = prev.filter(c => c.id !== id);
                return [updated, ...filtered];
            });
        };

        // Registro de eventos
        socket.on('contacts_online', handleContactsOnline);
        socket.on('contact_online', handleContactOnline);
        socket.on('contact_offline', handleContactOffline);
        socket.on('presence:update', (p: { user_id: number; status: 'online' | 'offline' }) => (p.status === 'online' ? handleContactOnline({ userId: p.user_id }) : handleContactOffline({ userId: p.user_id })));
        socket.on('typing:update', handleTypingUpdate);
        socket.on('user_typing_message', handleTyping);
        socket.on('user_stopped_typing', handleStopTyping);
        socket.on('message:new', handleNewMessage);
        socket.on('new_message', handleNewMessage);
        socket.on('conversation:updated', (p: { conversation_id: number; last_message?: { content: string; created_at: string } }) => { if (p.last_message) handleNewMessage({ conversation_id: p.conversation_id, message: p.last_message }); });

        return () => {
            socket.off('contacts_online', handleContactsOnline);
            socket.off('contact_online', handleContactOnline);
            socket.off('contact_offline', handleContactOffline);
            socket.off('presence:update');
            socket.off('typing:update', handleTypingUpdate);
            socket.off('user_typing_message', handleTyping);
            socket.off('user_stopped_typing', handleStopTyping);
            socket.off('message:new', handleNewMessage);
            socket.off('new_message', handleNewMessage);
            socket.off('conversation:updated');
        };
    }, [socket]);

    return { 
        conversations, 
        setConversations, 
        loading, 
        onlineUsers, 
        typingStatus 
    };
};