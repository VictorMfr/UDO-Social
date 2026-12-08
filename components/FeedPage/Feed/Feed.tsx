import { Fragment } from "react/jsx-runtime";
import PostForm from "./PostForm";
import PostList from "./PostList/PostList";
import CommentModal from "./CommentModal";
import { useEffect, useState } from "react";
import api from "@/lib/axios";

export interface Post {
  id: number;
  content: string;
  media_url?: string;
  username: string;
  created_at: string;
  avatar: string;
  user_id: number;
}

export interface ICommentModal {
  open: boolean;
  selectedPost: Post | null;
}

export default function Feed({ userId }: { userId?: number }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [commentModal, setCommentModal] = useState<ICommentModal>({ open: false, selectedPost: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError(null);
        const postsRes = await api.get(userId ? `/posts?userId=${userId}` : "/posts");
        setPosts(postsRes.data);
      } catch (e) {
        console.error("Error cargando datos:", e);
        setError("No se pudieron cargar las publicaciones.");
      } finally {
        setLoading(false);
      }
    };
    void fetchPosts();
  }, [userId]);

  return (
    <Fragment>
      {!userId && <PostForm setPosts={setPosts} />}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}
      <PostList posts={posts} setCommentModal={setCommentModal} loadingPosts={loading} allowUserClickProfile={!userId} />
      <CommentModal commentModal={commentModal} setCommentModal={setCommentModal} />
    </Fragment>
  );
}
