"use client";

import Profile from "@/components/FeedPage/Profile";
import Feed from "@/components/FeedPage/Feed/Feed";
import DiscoverPeople from "@/components/FeedPage/DiscoverPeople";
import InboxCard from "@/features/chat/components/InboxCard";
import Tools from "@/features/tools/Tools";

export default function FeedPage() {
  return (
    <main className="grid grid-cols-1 gap-6 md:grid-cols-12">
      <aside className="hidden space-y-6 md:col-span-4 md:block lg:col-span-3">
        <div className="sticky top-24 space-y-6">
          <Profile />
          <Tools />
        </div>
      </aside>

      <section className="col-span-1 space-y-6 md:col-span-8 lg:col-span-6">
        <div className="space-y-6 lg:hidden">
          <Profile />
          <DiscoverPeople />
        </div>
        <Feed />
        <div className="lg:hidden">
          <InboxCard />
        </div>
      </section>

      <aside className="hidden lg:col-span-3 lg:block">
        <div className="sticky top-24 space-y-6">
          <DiscoverPeople />
          <InboxCard />
        </div>
      </aside>
    </main>
  );
}
