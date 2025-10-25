import { type NextRequest, NextResponse } from "next/server"
import Database from "better-sqlite3"
import path from "path"

const dbPath = path.join(process.cwd(), "forum.db")
const db = new Database(dbPath)

// GET: Fetch a specific post with its comments
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const postId = params.id

    // Fetch the post
    const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(postId)

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 })
    }

    // Fetch comments for this post
    const comments = db.prepare("SELECT * FROM comments WHERE postId = ? ORDER BY createdAt ASC").all(postId)

    return NextResponse.json({
      ...post,
      comments,
    })
  } catch (error) {
    console.error("Error fetching post:", error)
    return NextResponse.json({ error: "Failed to fetch post" }, { status: 500 })
  }
}
