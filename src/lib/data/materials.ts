import "server-only";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { Material } from "@/types/material";

const { materials, lessons } = schema;

const columns = {
  id: materials.id,
  title: materials.title,
  kind: materials.kind,
  url: materials.url,
  note: materials.note,
  lessonId: materials.lessonId,
  lessonTopic: lessons.topic,
  createdAt: materials.createdAt,
};

export async function listMaterials(limit = 100): Promise<Material[]> {
  return db
    .select(columns)
    .from(materials)
    .leftJoin(lessons, eq(materials.lessonId, lessons.id))
    .orderBy(desc(materials.createdAt))
    .limit(limit);
}

export async function listMaterialsForLesson(lessonId: number): Promise<Material[]> {
  return db
    .select(columns)
    .from(materials)
    .leftJoin(lessons, eq(materials.lessonId, lessons.id))
    .where(eq(materials.lessonId, lessonId))
    .orderBy(desc(materials.createdAt));
}
