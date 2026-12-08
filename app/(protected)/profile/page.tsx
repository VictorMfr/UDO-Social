"use client";
import { useEffect, useState } from "react";
import api from "@/lib/axios";
import Card from "@/components/UI/Card";
import Title from "@/components/UI/Title";
import Text from "@/components/UI/Text";
import Button from "@/components/UI/Button";
import Avatar from "@/components/Avatar";

interface UserData {
  id: number;
  username: string;
  email: string;
  bio: string;
  avatar: string | null;
}

export default function Profile() {
  const [user, setUser] = useState<UserData | null>(null);
  const [bio, setBio] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    const getProfile = async () => {
      try {
        const response = await api.get("/users/me");
        setUser(response.data);
        setBio(response.data.bio || "");
      } catch (error) {
        console.error("Error al cargar perfil:", error);
        setFeedback({ type: "error", text: "No se pudo cargar tu perfil." });
      } finally {
        setLoadingProfile(false);
      }
    };
    void getProfile();
  }, []);

  const updateProfile = async () => {
    setIsUpdating(true);
    setFeedback(null);
    try {
      const response = await api.put("/users/me", { bio });
      if (response.status === 200) setFeedback({ type: "success", text: "Información actualizada correctamente." });
    } catch (error) {
      console.error("Error al actualizar:", error);
      setFeedback({ type: "error", text: "No se pudieron guardar los cambios." });
    } finally {
      setIsUpdating(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card padding="lg" className="animate-pulse space-y-4">
          <div className="mx-auto h-24 w-24 rounded-full bg-slate-200" />
          <div className="mx-auto h-5 w-40 rounded bg-slate-200" />
          <div className="h-28 rounded bg-slate-100" />
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-sm font-semibold text-blue-700">Perfil</p>
        <Title variant="h3" className="text-slate-900">Tu perfil</Title>
        <Text variant="sm" className="text-slate-500">Actualiza tu información visible para la comunidad.</Text>
      </div>

      <Card variant="elevated" padding="lg" className="space-y-6">
        <div className="flex flex-col items-center gap-3 border-b border-slate-100 pb-6 text-center">
          <Avatar initialSrc={user?.avatar} size="xl" editable={true} />
          <div>
            <Text variant="xl" weight="bold" className="text-slate-900">{user?.username}</Text>
            <Text variant="sm" className="text-slate-500">{user?.email}</Text>
          </div>
        </div>

        <div className="space-y-3">
          <label htmlFor="bio" className="text-sm font-medium text-slate-700">Biografía</label>
          <textarea
            id="bio"
            className="min-h-[130px] w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="Cuéntale a la comunidad de la UDO sobre ti..."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={280}
          />
          <div className="flex items-center justify-between gap-3">
            <Text variant="xs" className="text-slate-500">Visible para otros estudiantes.</Text>
            <Text variant="xs" className="text-slate-400">{bio.length}/280</Text>
          </div>
        </div>

        {feedback && (
          <div className={`rounded-xl border px-4 py-3 text-sm ${feedback.type === "success" ? "border-green-200 bg-green-50 text-green-700" : "border-red-200 bg-red-50 text-red-700"}`} role="status">
            {feedback.text}
          </div>
        )}

        <div className="flex justify-end">
          <Button onClick={updateProfile} isLoading={isUpdating} disabled={isUpdating}>Guardar cambios</Button>
        </div>
      </Card>
    </div>
  );
}
