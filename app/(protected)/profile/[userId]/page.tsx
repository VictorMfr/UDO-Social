"use client";

import { use, useEffect, useState } from "react";
import api from "@/lib/axios";
import Card from "@/components/UI/Card";
import Avatar from "@/components/Avatar";
import Text from "@/components/UI/Text";
import Title from "@/components/UI/Title";
import Button from "@/components/UI/Button";
import Feed from "@/components/FeedPage/Feed/Feed";

interface PublicUser {
  id: number;
  avatar: string | null;
  username: string;
  bio: string | null;
}

type RelationshipStatus = "none" | "pending_sent" | "pending_received" | "friends" | "rejected_sent" | "rejected_received";
interface RelationshipResponse { status: RelationshipStatus; request_id: number | null; }

export default function UserPublicProfile({ params }: { params: Promise<{ userId: string }> }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [relationship, setRelationship] = useState<RelationshipResponse>({ status: "none", request_id: null });
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const { userId } = use(params);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await api.get(`/users/${userId}`);
        setUser(response.data);
      } catch (error) {
        console.error("Error cargando perfil", error);
      } finally {
        setLoading(false);
      }
    };
    void fetchUserProfile();
  }, [userId]);

  useEffect(() => {
    const fetchRelationship = async () => {
      try {
        const res = await api.get<RelationshipResponse>(`/friendships/status/${userId}`);
        setRelationship(res.data);
      } catch (error) {
        console.error("Error cargando estado de amistad", error);
      }
    };
    if (userId) void fetchRelationship();
  }, [userId]);

  const refreshRelationship = async () => {
    try {
      const res = await api.get<RelationshipResponse>(`/friendships/status/${userId}`);
      setRelationship(res.data);
    } catch (error) {
      console.error("Error actualizando estado de amistad", error);
    }
  };

  const sendRequest = async () => {
    if (!user) return;
    setActionLoading(true); setFeedback(null);
    try {
      const res = await api.post("/friendships/requests", { receiver_id: user.id });
      const status = res.data?.status as RelationshipStatus | undefined;
      if (status === "pending_sent" || status === "pending_received" || status === "friends") {
        setRelationship({ status, request_id: res.data?.request?.id ?? null });
      } else {
        await refreshRelationship();
      }
      if (status === "pending_received") setFeedback("Este usuario ya te envió una solicitud. Puedes aceptarla.");
      if (status === "friends") setFeedback("Ya son amigos.");
      if (status === "pending_sent") setFeedback("Solicitud enviada.");
    } catch (error: unknown) {
      const apiError = error as { response?: { data?: { error?: string } } };
      setFeedback(apiError.response?.data?.error || "No se pudo enviar la solicitud.");
      await refreshRelationship();
    } finally { setActionLoading(false); }
  };

  const acceptRequest = async () => {
    if (!relationship.request_id) return;
    setActionLoading(true); setFeedback(null);
    try {
      await api.patch(`/friendships/requests/${relationship.request_id}/accept`);
      setRelationship({ status: "friends", request_id: relationship.request_id });
      setFeedback("Solicitud aceptada.");
    } catch (error: unknown) {
      const apiError = error as { response?: { status?: number; data?: { error?: string } } };
      const status = apiError.response?.status;
      if (status === 403) setFeedback("No tienes permiso para aceptar esta solicitud.");
      else if (status === 409) setFeedback("La solicitud ya fue resuelta.");
      else setFeedback(apiError.response?.data?.error || "No se pudo aceptar la solicitud.");
      await refreshRelationship();
    } finally { setActionLoading(false); }
  };

  const rejectRequest = async () => {
    if (!relationship.request_id) return;
    setActionLoading(true); setFeedback(null);
    try {
      await api.patch(`/friendships/requests/${relationship.request_id}/reject`);
      setRelationship({ status: "rejected_sent", request_id: relationship.request_id });
      setFeedback("Solicitud rechazada.");
      await refreshRelationship();
    } catch (error: unknown) {
      const apiError = error as { response?: { status?: number; data?: { error?: string } } };
      const status = apiError.response?.status;
      if (status === 403) setFeedback("No tienes permiso para rechazar esta solicitud.");
      else if (status === 409) setFeedback("La solicitud ya fue resuelta.");
      else setFeedback(apiError.response?.data?.error || "No se pudo rechazar la solicitud.");
      await refreshRelationship();
    } finally { setActionLoading(false); }
  };

  if (loading) return <Card padding="lg" className="max-w-xl mx-auto"><Text className="text-slate-500">Cargando perfil...</Text></Card>;
  if (!user) return <Card padding="lg" className="max-w-xl mx-auto"><Text className="text-slate-700">Usuario no encontrado.</Text></Card>;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <aside className="md:col-span-4 lg:col-span-3">
          <Card variant="elevated" padding="lg" className="sticky top-24 flex flex-col items-center text-center gap-3">
            <Avatar initialSrc={user.avatar} size="xl" editable={false} />
            <div>
              <Title variant="h3" className="text-slate-900">{user.username}</Title>
              <Text variant="sm" className="text-slate-500">@{user.username.toLowerCase()}</Text>
            </div>
            <div className="w-full border-t border-slate-100 pt-4">
              <Text className="text-slate-600 text-sm leading-relaxed">{user.bio || "Este estudiante aún no ha definido su biografía."}</Text>
            </div>
            <div className="w-full border-t border-slate-100 pt-4 space-y-2">
              {relationship.status === "friends" && <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-700">Amigos</span>}
              {relationship.status === "pending_sent" && <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">Solicitud enviada</span>}
              {relationship.status === "pending_received" && (
                <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
                  <Button size="sm" onClick={acceptRequest} isLoading={actionLoading} disabled={actionLoading}>Aceptar</Button>
                  <Button size="sm" intent="secondary" onClick={rejectRequest} disabled={actionLoading}>Rechazar</Button>
                </div>
              )}
              {(relationship.status === "none" || relationship.status === "rejected_sent" || relationship.status === "rejected_received") && (
                <Button size="sm" onClick={sendRequest} isLoading={actionLoading} disabled={actionLoading} className="w-full">
                  {relationship.status === "rejected_sent" || relationship.status === "rejected_received" ? "Enviar solicitud de nuevo" : "Agregar amigo"}
                </Button>
              )}
              {feedback && <Text variant="xs" className="text-slate-600" aria-live="polite">{feedback}</Text>}
            </div>
          </Card>
        </aside>
        <main className="md:col-span-8 lg:col-span-9 space-y-4">
          <div>
            <Text variant="sm" weight="semibold" className="text-slate-700">Publicaciones</Text>
          </div>
          <Feed userId={user.id} />
        </main>
      </div>
    </div>
  );
}
