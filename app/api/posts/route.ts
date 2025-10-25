import { type NextRequest, NextResponse } from "next/server"
import Database from "better-sqlite3"
import path from "path"

// Initialize SQLite database
const dbPath = path.join(process.cwd(), "forum.db")
const db = new Database(dbPath)

// Create tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    author TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    postId INTEGER NOT NULL,
    content TEXT NOT NULL,
    author TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (postId) REFERENCES posts(id)
  );
`)

// GET: Fetch all posts with comment count
export async function GET() {
  try {
    const posts = db
      .prepare(
        `
      SELECT 
        p.id,
        p.title,
        p.content,
        p.author,
        p.createdAt,
        COUNT(c.id) as commentCount
      FROM posts p
      LEFT JOIN comments c ON p.id = c.postId
      GROUP BY p.id
      ORDER BY p.createdAt DESC
    `,
      )
      .all()

    return NextResponse.json(posts)
  } catch (error) {
    console.error("Error fetching posts:", error)
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 })
  }
}

// POST: Create a new post
export async function POST(request: NextRequest) {
  try {
    const { title, content, author } = await request.json()

    if (!title || !content || !author) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const result = db.prepare("INSERT INTO posts (title, content, author) VALUES (?, ?, ?)").run(title, content, author)

    return NextResponse.json(
      {
        id: result.lastInsertRowid,
        title,
        content,
        author,
        createdAt: new Date().toISOString(),
        commentCount: 0,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating post:", error)
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 })
  }
}
