import { Dispatch, SetStateAction } from "react";
import { ICommentModal, Post as IPost } from "../Feed";
import Post from "./Post/Post";
import Card from "@/components/UI/Card";
import Text from "@/components/UI/Text";

export default function PostList({
  posts,
  loadingPosts,
  setCommentModal,
  allowUserClickProfile,
}: {
  posts: IPost[];
  loadingPosts: boolean;
  setCommentModal: Dispatch<SetStateAction<ICommentModal>>;
  allowUserClickProfile?: boolean;
}) {
  const openCommentModal = (post: IPost) => {
    setCommentModal({ open: true, selectedPost: post });
  };

  if (loadingPosts) {
    return (
      <div className="space-y-4" aria-label="Cargando publicaciones">
        {[0, 1].map((i) => (
          <Card key={i} variant="elevated" padding="md" className="animate-pulse space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-slate-200" />
              <div className="space-y-2 flex-1">
                <div className="h-3 w-28 rounded bg-slate-200" />
                <div className="h-3 w-20 rounded bg-slate-100" />
              </div>
            </div>
            <div className="h-16 rounded bg-slate-100" />
          </Card>
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <Card padding="md" className="text-center">
        <Text variant="sm" className="text-slate-500">No hay publicaciones todavía.</Text>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <Card key={post.id} variant="elevated" padding="none" className="overflow-hidden">
          <Post post={post} allowUserClickProfile={allowUserClickProfile} />
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex gap-6 text-slate-500 text-sm">
            <button
              onClick={() => openCommentModal(post)}
              className="hover:text-blue-700 transition-colors flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              Comentar
            </button>
          </div>
        </Card>
      ))}
    </div>
  );
}
