import api from "@/lib/axios";
import { Dispatch, SetStateAction, useState } from "react";
import { Post } from "./Feed";
import Card from "@/components/UI/Card";
import Button from "@/components/UI/Button";
import Text from "@/components/UI/Text";

export default function PostForm({ setPosts }: { setPosts: Dispatch<SetStateAction<Post[]>> }) {
  const [newPost, setNewPost] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newPost.trim() && !image) || loading) return;
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("content", newPost);
    if (image) formData.append("image", image);

    try {
      const response = await api.post("/posts", formData, { headers: { "Content-Type": "multipart/form-data" } });
      if (response.status === 201) {
        setPosts((prev) => [response.data, ...prev]);
        setNewPost("");
        setImage(null);
        setPreview(null);
      }
    } catch (err) {
      console.error("Error al publicar:", err);
      setError("No se pudo publicar. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  return (
    <Card variant="elevated" padding="md">
      <form onSubmit={handleCreatePost} className="space-y-3">
        <div>
          <label htmlFor="post-content" className="sr-only">Crear publicación</label>
          <textarea
            id="post-content"
            placeholder="¿Qué está pasando en la UDO?"
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            className="w-full min-h-24 resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            maxLength={1000}
          />
        </div>

        {preview && (
          <div className="relative">
            <img src={preview} alt="Vista previa" className="max-h-72 w-full rounded-xl object-cover border border-slate-200" />
            <button
              type="button"
              onClick={() => { setImage(null); setPreview(null); }}
              className="absolute top-2 right-2 rounded-full bg-slate-900/70 px-2 py-1 text-xs text-white hover:bg-slate-900"
              aria-label="Quitar imagen"
            >
              Quitar
            </button>
          </div>
        )}

        {error && <Text variant="sm" className="text-red-600">{error}</Text>}

        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-blue-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Imagen</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
          </label>

          <Button type="submit" isLoading={loading} disabled={(!newPost.trim() && !image) || loading}>
            Publicar
          </Button>
        </div>
      </form>
    </Card>
  );
}
