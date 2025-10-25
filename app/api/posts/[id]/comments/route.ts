import { type NextRequest, NextResponse } from "next/server"
import Database from "better-sqlite3"
import path from "path"

const dbPath = path.join(process.cwd(), "forum.db")
const db = new Database(dbPath)

// POST: Add a comment to a post
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const postId = params.id
    const { content, author } = await request.json()

    if (!content || !author) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Verify post exists
    const post = db.prepare("SELECT id FROM posts WHERE id = ?").get(postId)
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 })
    }

    // Insert comment
    const result = db
      .prepare("INSERT INTO comments (postId, content, author) VALUES (?, ?, ?)")
      .run(postId, content, author)

    return NextResponse.json(
      {
        id: result.lastInsertRowid,
        postId,
        content,
        author,
        createdAt: new Date().toISOString(),
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error adding comment:", error)
    return NextResponse.json({ error: "Failed to add comment" }, { status: 500 })
  }
}
