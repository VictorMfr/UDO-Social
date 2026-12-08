"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/axios";
import Avatar from "@/components/Avatar";
import Card from "@/components/UI/Card";
import Text from "@/components/UI/Text";
import Button from "@/components/UI/Button";
import { useUserContext } from "@/context/UserProvider";
import type { DiscoverPeopleResponse, SuggestedPerson } from "./DiscoverPeople.types";

type DiscoveryState = "loading" | "ready" | "empty" | "error";
type RelationshipStatus = "none" | "pending_sent" | "pending_received" | "friends" | "rejected_sent" | "rejected_received";
interface RelationshipResponse { status: RelationshipStatus; request_id: number | null; }

export default function DiscoverPeople() {
  const { user } = useUserContext();
  const [items, setItems] = useState<SuggestedPerson[]>([]);
  const [state, setState] = useState<DiscoveryState>("loading");
  const [relationships, setRelationships] = useState<Record<number, RelationshipResponse>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const fetchDiscoverPeople = async () => {
      setState("loading");
      setFeedback(null);
      try {
        const response = await api.get<DiscoverPeopleResponse>("/users/discover", {
          params: { limit: 5 },
        });

        if (!active) return;

        const nextItems = Array.isArray(response.data?.items)
          ? response.data.items.filter(
              (item): item is SuggestedPerson =>
                typeof item?.id === "number" &&
                typeof item?.username === "string" &&
                (typeof item?.avatar === "string" || item?.avatar === null),
            ).slice(0, 5)
          : [];

        const uniqueItems = nextItems.filter(
          (item, index, arr) => arr.findIndex((candidate) => candidate.id === item.id) === index,
        );

        setItems(uniqueItems);
        setState(uniqueItems.length > 0 ? "ready" : "empty");

        if (uniqueItems.length > 0) {
          const entries = await Promise.all(uniqueItems.map(async (person) => {
            try {
              const rel = await api.get<RelationshipResponse>(`/friendships/status/${person.id}`);
              return [person.id, rel.data] as const;
            } catch {
              return [person.id, { status: "none", request_id: null } as RelationshipResponse] as const;
            }
          }));
          if (!active) return;
          setRelationships(Object.fromEntries(entries));
        } else {
          setRelationships({});
        }
      } catch (error) {
        console.error("Error cargando sugerencias de personas:", error);
        if (!active) return;
        setItems([]);
        setRelationships({});
        setState("error");
      }
    };

    fetchDiscoverPeople();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const refreshRelationship = async (personId: number) => {
    try {
      const rel = await api.get<RelationshipResponse>(`/friendships/status/${personId}`);
      setRelationships((prev) => ({ ...prev, [personId]: rel.data }));
    } catch {
      // keep previous state
    }
  };

  const sendRequest = async (personId: number) => {
    setBusyId(personId);
    setFeedback(null);
    try {
      const res = await api.post("/friendships/requests", { receiver_id: personId });
      const status = res.data?.status as RelationshipStatus | undefined;
      if (status) {
        setRelationships((prev) => ({ ...prev, [personId]: { status, request_id: res.data?.request?.id ?? prev[personId]?.request_id ?? null } }));
      }
      if (status === "pending_received") setFeedback("Ya tienes una solicitud pendiente de esta persona. Ábrela en Notificaciones.");
      if (status === "friends") setFeedback("Ya son amigos.");
    } catch (error: unknown) {
      const apiError = error as { response?: { data?: { error?: string } } };
      setFeedback(apiError.response?.data?.error || "No se pudo enviar la solicitud.");
      await refreshRelationship(personId);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Card variant="elevated" padding="md" className="space-y-3">
      <div>
        <Text variant="lg" weight="bold" className="text-slate-900">
          Descubrir personas
        </Text>
        <Text variant="sm" className="text-slate-500">
          Encuentra otros miembros en la plataforma
        </Text>
      </div>

      {state === "loading" && (
        <div className="space-y-3" aria-label="Cargando sugerencias">
          {[0, 1, 2].map((index) => (
            <div key={index} className="flex items-center gap-3 animate-pulse">
              <div className="h-10 w-10 rounded-full bg-slate-200" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-28 rounded bg-slate-200" />
                <div className="h-3 w-20 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {state === "empty" && (
        <Text variant="sm" className="text-slate-500">
          No hay personas para descubrir por ahora.
        </Text>
      )}

      {state === "error" && (
        <Text variant="sm" className="text-slate-500">
          No se pudieron cargar las sugerencias en este momento.
        </Text>
      )}

      {feedback && state !== "loading" && (
        <Text variant="xs" className="text-slate-500">{feedback}</Text>
      )}

      {state === "ready" && (
        <ul className="space-y-3">
          {items.map((person) => {
            const rel = relationships[person.id]?.status ?? "none";
            return (
              <li key={person.id} className="flex items-center gap-3">
                <Link
                  href={`/profile/${person.id}`}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-2 -m-2 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  aria-label={`Ver perfil de ${person.username}`}
                >
                  <Avatar initialSrc={person.avatar} size="sm" />
                  <div className="min-w-0 flex-1">
                    <Text variant="sm" weight="semibold" className="text-slate-900 truncate">
                      {person.username}
                    </Text>
                    <Text variant="xs" className="text-slate-500 truncate">
                      Ver perfil
                    </Text>
                  </div>
                </Link>
                <div className="shrink-0">
                  {rel === "friends" ? (
                    <Text variant="xs" weight="semibold" className="text-green-700">Amigos</Text>
                  ) : rel === "pending_sent" ? (
                    <Text variant="xs" weight="semibold" className="text-slate-500">Pendiente</Text>
                  ) : rel === "pending_received" ? (
                    <Link href="/notifications" className="text-xs font-medium text-blue-700 hover:underline">Responder</Link>
                  ) : (
                    <Button size="sm" intent="secondary" onClick={() => sendRequest(person.id)} isLoading={busyId === person.id} disabled={busyId !== null && busyId !== person.id}>
                      Agregar
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
