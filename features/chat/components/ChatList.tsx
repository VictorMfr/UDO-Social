import { useMemo } from "react";
import { ContactUser } from "../chat.types";
import { formatDate } from "@/lib/formatDate";
import { useConversations } from "../hooks/useConversations";
import { useSearchUsers } from "../hooks/useSearchUsers";
import NoResultsMessage from "./NoResultsMessage";
import ChatListItem from "./ChatListItem";

export default function ChatList({
  searchTerm,
  onSelectChat,
}: {
  searchTerm: string;
  onSelectChat: (user: ContactUser, conversationId?: number) => void;
}) {
  const { conversations, loading, onlineUsers, typingStatus } = useConversations();

  const filteredConversations = useMemo(() => {
    if (!searchTerm) return conversations;
    return conversations.filter((conversation) => {
      if (conversation.type === "PRIVATE") {
        return conversation.other_participants[0].user.username.toLowerCase().includes(searchTerm.toLowerCase());
      }
      return false;
    });
  }, [searchTerm, conversations]);

  const { foundUsers, isSearchingAPI } = useSearchUsers(searchTerm, filteredConversations.length);

  const showSkeleton = loading || isSearchingAPI;
  const noResults = !showSkeleton && searchTerm && searchTerm.length > 2 && filteredConversations.length === 0 && foundUsers.length === 0;
  const isEmptyContacts = !loading && conversations.length === 0 && !searchTerm;

  if (showSkeleton) {
    return (
      <div className="space-y-3 py-2" aria-label="Cargando conversaciones">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3 animate-pulse">
            <div className="h-10 w-10 rounded-full bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-28 rounded bg-slate-200" />
              <div className="h-3 w-40 rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isEmptyContacts) return <p className="text-sm text-slate-500 py-3">Aún no tienes conversaciones. Busca un usuario para empezar.</p>;
  if (noResults) return <NoResultsMessage />;

  return (
    <div className="max-h-[420px] overflow-y-auto pr-1">
      {filteredConversations.map((conv) => {
        const partner = conv.other_participants[0].user;
        return (
          <ChatListItem
            key={conv.id}
            username={partner.username}
            avatarSrc={partner.avatar}
            date={formatDate(conv.updated_at)}
            lastMessage={conv.lastMessage.content}
            isOnline={onlineUsers.has(partner.id)}
            isTyping={!!typingStatus[conv.id]}
            onClick={() => onSelectChat(partner, conv.id)}
          />
        );
      })}

      {filteredConversations.length === 0 &&
        foundUsers.map((user) => (
          <ChatListItem
            key={`user-${user.id}`}
            username={user.username}
            avatarSrc={user.avatar}
            date=""
            lastMessage="Empezar nueva conversación"
            isOnline={onlineUsers.has(user.id)}
            isTyping={false}
            onClick={() => onSelectChat(user)}
          />
        ))}
    </div>
  );
}
