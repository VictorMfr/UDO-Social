import ChatFloatingWindow from "@/features/chat/components/ChatFloatingWindows";
import SearchBar from "@/features/chat/components/SearchBar";
import Card from "@/components/UI/Card";
import Text from "@/components/UI/Text";
import InboxSkeleton from "./InboxSkeleton";
import { useUserContext } from "@/context/UserProvider";
import { useState } from "react";
import { useChatWindow } from "../hooks/useChatWindow";
import ChatList from "./ChatList";

export default function InboxCard() {
  const { loading } = useUserContext();
  const [searchTerm, setSearchTerm] = useState("");
  const { chatWindow, openChat, closeChat } = useChatWindow();

  if (loading) return <InboxSkeleton />;

  return (
    <Card className="space-y-3" variant="elevated" padding="md">
      <div className="space-y-1">
        <Text variant="lg" weight="bold" className="text-slate-900">Mensajes</Text>
        <Text variant="xs" className="text-slate-500">Conversaciones recientes</Text>
      </div>
      <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
      <ChatList searchTerm={searchTerm} onSelectChat={openChat} />
      <ChatFloatingWindow chat={chatWindow} onClose={closeChat} />
    </Card>
  );
}
