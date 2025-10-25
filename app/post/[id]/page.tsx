"use client"

import type React from "react"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"

interface Comment {
  id: number
  postId: number
  content: string
  author: string
  createdAt: string
}

interface Post {
  id: number
  title: string
  content: string
  author: string
  createdAt: string
  comments: Comment[]
}

export default function PostDetailPage() {
  const params = useParams()
  const postId = params.id as string
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [commentAuthor, setCommentAuthor] = useState("")
  const [commentContent, setCommentContent] = useState("")
  const [submittingComment, setSubmittingComment] = useState(false)
  const [commentError, setCommentError] = useState<string | null>(null)

  const fetchPost = async () => {
    try {
      const res = await fetch(`/api/posts/${postId}`)
      if (!res.ok) throw new Error("Post not found")
      const data = await res.json()
      setPost(data)
      setError(null)
    } catch (err) {
      console.error("Error fetching post:", err)
      setError(err instanceof Error ? err.message : "Failed to fetch post")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPost()
  }, [postId])

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCommentError(null)
    setSubmittingComment(true)

    try {
      if (!commentAuthor.trim() || !commentContent.trim()) {
        setCommentError("Both name and comment are required")
        setSubmittingComment(false)
        return
      }

      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          author: commentAuthor.trim(),
          content: commentContent.trim(),
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to add comment")
      }

      // Clear form and refresh post data
      setCommentAuthor("")
      setCommentContent("")
      await fetchPost()
    } catch (err) {
      console.error("Error adding comment:", err)
      setCommentError(err instanceof Error ? err.message : "Failed to add comment")
    } finally {
      setSubmittingComment(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg text-gray-600">Loading post...</p>
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <header className="bg-white border-b border-slate-200 shadow-sm">
          <div className="max-w-4xl mx-auto px-6 py-8">
            <Link
              href="/"
              className="text-blue-600 hover:text-blue-700 font-semibold mb-4 inline-block transition-colors duration-200"
            >
              ← Back to Forum
            </Link>
          </div>
        </header>
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="bg-white rounded-lg p-8 text-center border border-slate-200 shadow-sm">
            <p className="text-red-600 text-lg font-medium">{error || "Post not found"}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <Link
            href="/"
            className="text-blue-600 hover:text-blue-700 font-semibold mb-4 inline-block transition-colors duration-200"
          >
            ← Back to Forum
          </Link>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Post */}
        <article className="bg-white rounded-lg p-8 mb-8 border border-slate-200 shadow-sm">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">{post.title}</h1>
          <div className="flex items-center justify-between text-sm text-slate-500 mb-6 pb-6 border-b border-slate-200">
            <span>By {post.author}</span>
            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="prose prose-sm max-w-none text-slate-700 whitespace-pre-wrap">{post.content}</div>
        </article>

        {/* Comments Section */}
        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Comments ({post.comments.length})</h2>

          <form
            onSubmit={handleCommentSubmit}
            className="bg-white rounded-lg p-6 border border-slate-200 mb-8 shadow-sm"
          >
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Add a Comment</h3>

            {commentError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700 text-sm font-medium">{commentError}</p>
              </div>
            )}

            <div className="mb-4">
              <label htmlFor="comment-author" className="block text-sm font-semibold text-slate-900 mb-2">
                Your Name
              </label>
              <input
                type="text"
                id="comment-author"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                disabled={submittingComment}
              />
            </div>

            <div className="mb-4">
              <label htmlFor="comment-content" className="block text-sm font-semibold text-slate-900 mb-2">
                Comment
              </label>
              <textarea
                id="comment-content"
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                placeholder="Write your comment here"
                rows={4}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200"
                disabled={submittingComment}
              />
            </div>

            <button
              type="submit"
              disabled={submittingComment}
              className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-blue-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 shadow-sm hover:shadow-md"
            >
              {submittingComment ? "Posting..." : "Post Comment"}
            </button>
          </form>

          {/* Comments List */}
          {post.comments.length === 0 ? (
            <div className="bg-white rounded-lg p-8 text-center border border-slate-200 shadow-sm">
              <p className="text-gray-500 text-lg">No comments yet. Be the first to comment!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {post.comments.map((comment) => (
                <div
                  key={comment.id}
                  className="bg-white rounded-lg p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-semibold text-slate-900">{comment.author}</span>
                    <span className="text-xs text-slate-400">{new Date(comment.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-700 whitespace-pre-wrap">{comment.content}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
