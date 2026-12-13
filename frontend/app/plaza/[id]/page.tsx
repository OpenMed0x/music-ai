import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlazaThread } from "@/components/PlazaThread";
import { readGuestId } from "@/lib/identity";
import { EDIT_WINDOW_MS, getThread } from "@/lib/plaza";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const thread = await getThread(id);
  if (!thread) return { title: "帖子不存在 · 回声研究院" };
  return {
    title: `${thread.title} · 讨论广场`,
    description: thread.body.replace(/\s+/g, " ").slice(0, 120),
  };
}

export default async function ThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const thread = await getThread(id);
  if (!thread) notFound();

  const guestId = await readGuestId();
  const isAuthor = !!guestId && guestId === thread.author.id;
  const base = thread.editedAt ?? thread.createdAt;
  const canEdit = isAuthor && Date.now() - +new Date(base) <= EDIT_WINDOW_MS;

  return (
    <div className="mx-auto max-w-[820px] px-5 pb-24 pt-10 md:px-8 md:pt-14">
      <PlazaThread initialThread={thread} isAuthor={isAuthor} canEdit={canEdit} />
    </div>
  );
}
