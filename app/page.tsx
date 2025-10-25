"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

interface Post {
  id: number
  title: string
  content: string
  author: string
  createdAt: string
  commentCount: number
}

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch all posts from the API
    fetch("/api/posts")
      .then((res) => res.json())
      .then((data) => {
        setPosts(data)
        setLoading(false)
      })
      .catch((err) => {
        console.error("Error fetching posts:", err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg text-gray-600">Loading posts...</p>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Forum</h1>
          <p className="text-slate-600">Join the discussion and share your thoughts</p>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Create Post Button */}
        <div className="mb-8">
          <Link
            href="/create-post"
            className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-sm hover:shadow-md"
          >
            + Create New Post
          </Link>
        </div>

        {/* Posts List */}
        <div className="space-y-4">
          {posts.length === 0 ? (
            <div className="bg-white rounded-lg p-8 text-center border border-slate-200 shadow-sm">
              <p className="text-gray-500 text-lg">No posts yet. Be the first to create one!</p>
            </div>
          ) : (
            posts.map((post) => (
              <Link key={post.id} href={`/post/${post.id}`}>
                <div className="bg-white rounded-lg p-6 hover:shadow-md transition-shadow duration-200 cursor-pointer border border-slate-200 hover:border-slate-300">
                  <h2 className="text-2xl font-bold text-slate-900 mb-2 group-hover:text-blue-600">{post.title}</h2>
                  <p className="text-slate-600 mb-4 line-clamp-2">{post.content}</p>
                  <div className="flex items-center justify-between text-sm text-slate-500">
                    <span>By {post.author}</span>
                    <span className="text-slate-400">
                      {post.commentCount} {post.commentCount === 1 ? "comment" : "comments"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">{new Date(post.createdAt).toLocaleDateString()}</p>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </main>
  )
}
