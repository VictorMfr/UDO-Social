import { ChangeEventHandler, useEffect, useState } from "react";
import Avatar from "@/components/Avatar";
import Input from "@/components/UI/Input";
import Button from "@/components/UI/Button";
import { LuCheckCheck, LuSend } from "react-icons/lu";
import { formatDate } from "@/lib/formatDate";
import { messagingApi } from "../services/messagingApi";
import { useSocketContext } from "@/context/SocketProvider";
import { ChatWindow, Message } from "../chat.types";
import api from "@/lib/axios";

type RealtimeMessagePayload = { conversationId?: number; conversation_id?: number; message?: { id: number; content: string; date?: string; created_at?: string; origin?: 'other'|'self'|'system'; sender?: Message['sender'] } };
type TypingPayload = { conversationId?: number; conversation_id?: number; is_typing?: boolean };

const processMessagesWithDates = (messages: Message[]): Message[] => {
  const result: Message[] = [];

  messages.forEach((msg, index) => {
    const currentDate = new Date(msg.date).toLocaleDateString();
    const prevDate = index > 0
      ? new Date(messages[index - 1].date).toLocaleDateString()
      : null;

    // Si es el primer mensaje o la fecha cambió respecto al anterior
    if (currentDate !== prevDate) {
      result.push({
        id: -(index + 1000000), // ID único temporal para el separador
        origin: 'system',
        content: currentDate, // El contenido será la fecha formateada
        date: msg.date,
      });
    }
    result.push(msg);
  });

  return result;
};

export default function ChatFloatingWindow({
  chat,
  onClose
}: {
  chat: ChatWindow,
  onClose: () => void
}) {

  // Administracion de mensajes
  const [messagesList, setMessagesList] = useState<Message[]>([]);
  const [newMessageUserInput, setNewMessageUserInput] = useState("");
  const [isOtherTyping, setIsOtherTyping] = useState(false);

  // Socket
  const { socket } = useSocketContext();

  // Cargar mensajes cuando se abre una conversación existente
  useEffect(() => {
    const fetchMessages = async () => {
      if (chat.conversationId) {
        try {
          const data = await messagingApi.getMessages(chat.conversationId);
          setMessagesList(data);
        } catch (error) {
          console.error('Error al cargar mensajes', error);
        }
      } else {
        setMessagesList([]);
      }
    };

    fetchMessages();
  }, [chat.conversationId]);

  // Unirse a la sala de conversación y escuchar eventos de typing
  useEffect(() => {
    if (socket && chat.conversationId) {
      socket.emit('conversation:join', { conversation_id: chat.conversationId });
      socket.emit('join_conversation', chat.conversationId);
      const onTyping = (payload: TypingPayload) => {
        const id = payload.conversation_id ?? payload.conversationId;
        if (id === chat.conversationId) setIsOtherTyping(true);
      };
      const onTypingStop = (payload: TypingPayload) => {
        const id = payload.conversation_id ?? payload.conversationId;
        if (id === chat.conversationId) setIsOtherTyping(false);
      };
      const onTypingUpdate = (payload: TypingPayload) => {
        const id = payload.conversation_id ?? payload.conversationId;
        if (id === chat.conversationId) setIsOtherTyping(!!payload.is_typing);
      };
      socket.on('typing:update', onTypingUpdate);
      socket.on('user_typing_message', onTyping);
      socket.on('user_stopped_typing', onTypingStop);
      const onNew = (payload: RealtimeMessagePayload) => {
        const id = payload.conversationId ?? payload.conversation_id;
        const message = payload.message;
        if (id !== chat.conversationId || !message) return;
        setMessagesList(prev => {
          if (prev.some(msg => msg.id === message.id)) return prev;
          return [...prev, { id: message.id, content: message.content, date: message.date || message.created_at || new Date().toISOString(), origin: message.origin || 'other', sender: message.sender }];
        });
      };
      socket.on('message:new', onNew);
      socket.on('new_message', onNew);
    }

    return () => {
      if (socket && chat.conversationId) {
        socket.off('typing:update');
        socket.off('user_typing_message');
        socket.off('user_stopped_typing');
        socket.off('message:new');
        socket.off('new_message');
      }
    };
  }, [socket, chat.conversationId]);

  // Cuando usuario escribe un nuevo mensaje - detectar typing
  useEffect(() => {
    let typingTimeout: NodeJS.Timeout | undefined;

    if (newMessageUserInput.length > 0 && socket && chat.conversationId) {
      socket.emit('typing:start', { conversation_id: chat.conversationId });
      socket.emit('typing_message', chat.conversationId);
      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => {
        if (socket && chat.conversationId) {
          socket.emit('typing:stop', { conversation_id: chat.conversationId });
          socket.emit('stop_typing_message', chat.conversationId);
        }
      }, 2000);
    }

    if (newMessageUserInput.length === 0 && socket && chat.conversationId) {
      socket.emit('typing:stop', { conversation_id: chat.conversationId });
      socket.emit('stop_typing_message', chat.conversationId);
    }

    return () => {
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
    };
  }, [newMessageUserInput, socket, chat.conversationId]);

  // Handler para el input
  const changeUserInputMessage: ChangeEventHandler<HTMLInputElement, HTMLInputElement> = (e) => {
    setNewMessageUserInput(e.target.value);
  }


  // Cuando el usuario envia el mensaje
  const handleNewMessageSend = async () => {
    // Generar un ID temporal negativo para identificar el mensaje local
    const tempId = Date.now();

    // Primero se añade el nuevo mensaje a la lista con ID temporal
    setMessagesList(prev => [
      ...prev, {
        id: -tempId, // ID negativo para identificar como mensaje local
        content: newMessageUserInput,
        date: formatDate(new Date().toISOString()), origin: 'self'
      }
    ]);

    // Detener el indicador de typing
    if (socket && chat.conversationId) {
      socket.emit('typing:stop', { conversation_id: chat.conversationId });
      socket.emit('stop_typing_message', chat.conversationId);
    }

    try {
      if (chat.user?.new) {
        const response = await messagingApi.createConversation({
          receiver_user_id: chat.user.id,
          initial_message: newMessageUserInput
        });
        const respCreate = response as { id?: number; date?: string; created_at?: string; message?: { id?: number; created_at?: string } };
        const newId = respCreate.id || respCreate.message?.id;
        const createdAt = respCreate.date || respCreate.created_at || respCreate.message?.created_at;
        setMessagesList(prev => prev.map(msg => msg.id === -tempId ? { ...msg, id: newId ?? msg.id, date: createdAt ? formatDate(createdAt) : msg.date } : msg));
      } else if (chat.conversationId) {
        const response = await messagingApi.sendMessage({
          content: newMessageUserInput,
          conversation_id: chat.conversationId
        });
        const resp = response as { id?: number; date?: string; created_at?: string; message?: { id?: number; created_at?: string } };
        const newId = resp.id || resp.message?.id;
        const createdAt = resp.date || resp.created_at || resp.message?.created_at;
        setMessagesList(prev => prev.map(msg => msg.id === -tempId ? { ...msg, id: newId ?? msg.id, date: createdAt ? formatDate(createdAt) : msg.date } : msg));
      }
    } catch (error) {
      console.error(error);
    } finally {
      // Se limpia el campo
      setNewMessageUserInput("");
    }
  }

  // Cada vez que este componente se abre, se debe marcar como leido el mensaje el
  // otro participante
  useEffect(() => {
    if (chat.isOpen && chat.conversationId) {
      // Hacer la consulta a la ruta respectiva
      (async () => {
        await api.post('/participants', {
          conv_id: chat.conversationId
        }, { withCredentials: true });

        console.log('El usuario leyo los mensajes exitosamente')
      })()
    }
  }, [chat.isOpen, chat.conversationId]);



  if (!chat.isOpen || !chat.user) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 flex w-auto max-w-[calc(100vw-1.5rem)] flex-col rounded-xl border border-slate-200 bg-white shadow-2xl animate-in slide-in-from-bottom duration-300 sm:inset-x-auto sm:right-6 sm:bottom-4 sm:w-96">
      {/* Header */}
      <div className="flex cursor-pointer items-center justify-between rounded-t-xl border-b border-slate-200 bg-white p-3 hover:bg-slate-50">
        <div className="flex items-center gap-2">
          <Avatar
            initialSrc={chat.user.avatar}
            size="sm"
          />
          <span className="font-bold text-sm text-gray-800">{chat.user.username}</span>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Cuerpo de Mensajes */}
      <div className="flex h-72 flex-col gap-2 overflow-y-auto bg-slate-50 p-4 sm:h-80">
        {/* Aquí va tu mapeo de mensajes: <MessageList id={chat.conversationId} /> */}
        <p className="text-[11px] text-center text-slate-400">Estás chateando con {chat.user.username}</p>

        {processMessagesWithDates(messagesList).map((message) => {
          // CASO 1: Mensaje de Sistema (Separador de Fecha)
          if (message.origin === 'system') {
            return (
              <div key={message.id} className="flex justify-center my-2">
                <span className="bg-blue-100 text-blue-600 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                  {message.content === new Date().toLocaleDateString() ? 'Hoy' : message.content}
                </span>
              </div>
            );
          }

          // CASO 2: Mensajes Normales (Self / Other)
          return (
            <div
              key={message.id}
              className={`max-w-[80%] p-2 rounded-lg shadow-sm ${message.origin === 'self'
                  ? 'bg-blue-500 text-white ml-auto rounded-br-none'
                  : 'bg-white text-gray-800 mr-auto rounded-bl-none border border-gray-200'
                }`}
            >
              <p className="text-sm">{message.content}</p>
              <div className={`flex items-center gap-1 mt-1 ${message.origin === 'self' ? 'justify-end' : 'justify-start'}`}>
                <p className={`text-[9px] ${message.origin === 'self' ? 'text-blue-100' : 'text-gray-400'}`}>
                  {new Date(message.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                {message.origin === 'self' && <LuCheckCheck className="text-[10px]" />}
              </div>
            </div>
          );
        })}

        {/* Indicador de que el otro usuario está escribiendo */}
        {isOtherTyping && (
          <div className="flex items-center gap-1 ml-2 mb-2">
            <span className="text-[10px] text-gray-400 italic">El usuario está escribiendo</span>
            <div className="flex gap-1">
              <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce"></span>
              <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="flex gap-2 border-t border-slate-200 bg-white p-3">
        <Input
          value={newMessageUserInput}
          onChange={changeUserInputMessage}
          type="text"
          placeholder="Escribe un mensaje..."
        />

        <Button onClick={handleNewMessageSend}>
          <LuSend />
        </Button>
      </div>
    </div>
  );
}