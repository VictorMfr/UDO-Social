"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import Card from "@/components/UI/Card";
import Text from "@/components/UI/Text";
import Button from "@/components/UI/Button";
import Avatar from "@/components/Avatar";
import Title from "@/components/UI/Title";

interface Actor {
  id: number;
  username: string;
  avatar: string | null;
}

interface NotificationItem {
  id: number;
  type: "friend_request_received" | "friend_request_accepted" | "friend_request_rejected";
  read_at: string | null;
  created_at: string;
  friend_request_id: number | null;
  actor: Actor | null;
}

interface FriendRequestItem {
  id: number;
  sender_id: number;
  receiver_id: number;
  status: "pending" | "accepted" | "rejected";
  sender?: Actor | null;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [incoming, setIncoming] = useState<FriendRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const reload = async () => {
    const [notifRes, reqRes] = await Promise.all([
      api.get<{ items: NotificationItem[] }>("/notifications?limit=30"),
      api.get<{ items: FriendRequestItem[] }>("/friendships/requests?direction=incoming&status=pending"),
    ]);
    setNotifications(notifRes.data.items || []);
    setIncoming(reqRes.data.items || []);
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [notifRes, reqRes] = await Promise.all([
          api.get<{ items: NotificationItem[] }>("/notifications?limit=30"),
          api.get<{ items: FriendRequestItem[] }>("/friendships/requests?direction=incoming&status=pending"),
        ]);
        if (!active) return;
        setNotifications(notifRes.data.items || []);
        setIncoming(reqRes.data.items || []);
      } catch (e) {
        console.error("Error cargando notificaciones", e);
        if (active) setError("No se pudieron cargar las notificaciones.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    const interval = setInterval(() => { void reload().catch(() => {}); }, 30000);
    return () => { active = false; clearInterval(interval); };
  }, []);

  const markRead = async (id: number) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read_at: n.read_at ?? new Date().toISOString() } : n)));
      window.dispatchEvent(new Event("notifications:refresh"));
    } catch (e) {
      console.error(e);
      setFeedback("No se pudo marcar la notificación como leída.");
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
      window.dispatchEvent(new Event("notifications:refresh"));
      setFeedback("Notificaciones marcadas como leídas.");
    } catch (e) {
      console.error(e);
      setFeedback("No se pudieron marcar todas como leídas.");
    }
  };

  const respond = async (requestId: number, action: "accept" | "reject") => {
    setBusyId(requestId);
    setFeedback(null);
    try {
      await api.patch(`/friendships/requests/${requestId}/${action}`);
      setIncoming((prev) => prev.filter((r) => r.id !== requestId));
      setFeedback(action === "accept" ? "Solicitud aceptada." : "Solicitud rechazada.");
      await reload();
      window.dispatchEvent(new Event("notifications:refresh"));
    } catch (error: unknown) {
      const apiError = error as { response?: { status?: number; data?: { error?: string } } };
      const status = apiError.response?.status;
      if (status === 403) setFeedback("No tienes permiso para responder esta solicitud.");
      else if (status === 404) setFeedback("La solicitud no existe.");
      else if (status === 409) setFeedback("La solicitud ya fue resuelta.");
      else setFeedback(apiError.response?.data?.error || "No se pudo procesar la solicitud.");
    } finally {
      setBusyId(null);
    }
  };

  const label = (n: NotificationItem) => {
    const name = n.actor?.username ?? "Alguien";
    if (n.type === "friend_request_received") return `${name} te envió una solicitud de amistad.`;
    if (n.type === "friend_request_accepted") return `${name} aceptó tu solicitud de amistad.`;
    return `${name} rechazó tu solicitud de amistad.`;
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-700">Actividad</p>
          <Title variant="h3" className="text-slate-900">Notificaciones</Title>
          <Text variant="sm" className="text-slate-500">Solicitudes y novedades de tu red.</Text>
        </div>
        <Button size="sm" intent="secondary" onClick={markAllRead} disabled={loading || notifications.length === 0}>
          Marcar todas como leídas
        </Button>
      </div>

      {feedback && <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">{feedback}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <Card variant="elevated" padding="md" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Text variant="lg" weight="semibold" className="text-slate-900">Solicitudes pendientes</Text>
          {!loading && <span className="text-xs font-medium text-slate-500">{incoming.length}</span>}
        </div>
        {loading && <Text variant="sm" className="text-slate-500">Cargando solicitudes...</Text>}
        {!loading && incoming.length === 0 && <Text variant="sm" className="text-slate-500">No tienes solicitudes pendientes.</Text>}
        {!loading && incoming.map((req) => (
          <div key={req.id} className="flex flex-col gap-3 border-t border-slate-100 pt-3 first:border-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar initialSrc={req.sender?.avatar ?? null} size="sm" />
              <div className="min-w-0">
                <Text variant="sm" weight="semibold" className="text-slate-900 truncate">{req.sender?.username ?? `Usuario #${req.sender_id}`}</Text>
                <Text variant="xs" className="text-slate-500">Quiere ser tu amigo</Text>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => respond(req.id, "accept")} isLoading={busyId === req.id} disabled={busyId !== null && busyId !== req.id}>Aceptar</Button>
              <Button size="sm" intent="secondary" onClick={() => respond(req.id, "reject")} disabled={busyId !== null}>Rechazar</Button>
            </div>
          </div>
        ))}
      </Card>

      <Card variant="elevated" padding="md" className="space-y-2">
        <Text variant="lg" weight="semibold" className="text-slate-900">Actividad reciente</Text>
        {loading && <Text variant="sm" className="text-slate-500">Cargando actividad...</Text>}
        {!loading && notifications.length === 0 && <Text variant="sm" className="text-slate-500">No tienes notificaciones.</Text>}
        {!loading && notifications.map((n) => (
          <button
            key={n.id}
            onClick={() => markRead(n.id)}
            className={`w-full text-left flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${n.read_at ? "opacity-75" : "bg-blue-50/40"}`}
          >
            <Avatar initialSrc={n.actor?.avatar ?? null} size="sm" />
            <div className="flex-1 min-w-0">
              <Text variant="sm" className="text-slate-800">{label(n)}</Text>
              <Text variant="xs" className="text-slate-500">{new Date(n.created_at).toLocaleString()}</Text>
            </div>
            {!n.read_at && <span className="h-2.5 w-2.5 rounded-full bg-blue-600 shrink-0" aria-label="No leída" />}
          </button>
        ))}
      </Card>
    </div>
  );
}
