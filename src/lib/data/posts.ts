import "server-only";
import { desc } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { Post } from "@/types/post";

const { posts } = schema;

export async function listPosts(limit = 10): Promise<Post[]> {
  return db
    .select({ id: posts.id, title: posts.title, body: posts.body, videoUrl: posts.videoUrl, createdAt: posts.createdAt })
    .from(posts)
    .orderBy(desc(posts.createdAt))
    .limit(limit);
}
