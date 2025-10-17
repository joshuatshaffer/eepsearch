import type { Db } from "../db";
import { todoTable } from "../schema/todos";

export async function insertTodo(db: Db, text: string) {
  return await db.insert(todoTable).values({ text });
}

export async function getAllTodos(db: Db) {
  return await db.select().from(todoTable);
}
