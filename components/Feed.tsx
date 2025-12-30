import React, { useEffect, useState } from 'react';
import { Heart, MessageCircle, Send, Sparkles } from 'lucide-react';
import { api } from '../services/storage';
import { geminiService } from '../services/gemini';
import { Post, User } from '../types';

interface FeedProps {
  user: User;
}

const Feed: React.FC<FeedProps> = ({ user }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState<{ [key: string]: string }>({});
  const [suggestions, setSuggestions] = useState<{ [key: string]: string[] }>({});
  const [loadingSuggestions, setLoadingSuggestions] = useState<{ [key: string]: boolean }>({});

  const loadFeed = async () => {
    const res = await api.getFeed();
    if (res.success && res.data) {
      setPosts(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadFeed();
  }, []);

  const handleLike = async (postId: string) => {
    const res = await api.toggleLike(postId, user._id);
    if (res.success && res.data) {
      setPosts(posts.map(p => p._id === postId ? res.data! : p));
    }
  };

  const handleComment = async (postId: string) => {
    const text = commentText[postId];
    if (!text?.trim()) return;

    const res = await api.addComment(postId, user._id, user.username, text);
    if (res.success && res.data) {
      setPosts(posts.map(p => p._id === postId ? res.data! : p));
      setCommentText(prev => ({ ...prev, [postId]: '' }));
      setSuggestions(prev => ({ ...prev, [postId]: [] })); // Clear suggestions
    }
  };

  const getSuggestions = async (postId: string, content: string) => {
    setLoadingSuggestions(prev => ({ ...prev, [postId]: true }));
    const suggs = await geminiService.suggestComment(content);
    setSuggestions(prev => ({ ...prev, [postId]: suggs }));
    setLoadingSuggestions(prev => ({ ...prev, [postId]: false }));
  };

  if (loading) return <div className="text-center py-10 text-slate-500">Loading feed...</div>;

  return (
    <div className="space-y-6">
      {posts.map(post => (
        <div key={post._id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Post Header */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                {post.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-slate-800">{post.username}</p>
                <p className="text-xs text-slate-500">{new Date(post.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Post Content */}
          <div className="p-5">
            <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{post.content}</p>
          </div>

          {/* Actions */}
          <div className="px-4 py-3 bg-slate-50 flex items-center gap-6 border-t border-slate-100">
            <button
              onClick={() => handleLike(post._id)}
              className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                post.likes.includes(user._id) ? 'text-red-500' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Heart size={20} fill={post.likes.includes(user._id) ? "currentColor" : "none"} />
              {post.likes.length}
            </button>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <MessageCircle size={20} />
              {post.comments.length}
            </div>
          </div>

          {/* Comments Section */}
          <div className="bg-slate-50 px-4 py-3 border-t border-slate-100">
            {post.comments.length > 0 && (
              <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                {post.comments.map(comment => (
                  <div key={comment._id} className="bg-white p-3 rounded-lg border border-slate-200 text-sm">
                    <span className="font-semibold text-slate-800 mr-2">{comment.username}</span>
                    <span className="text-slate-600">{comment.content}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Comment Input */}
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={commentText[post._id] || ''}
                  onChange={(e) => setCommentText({ ...commentText, [post._id]: e.target.value })}
                  placeholder="Write a comment..."
                  className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                />
                <button
                   onClick={() => getSuggestions(post._id, post.content)}
                   disabled={loadingSuggestions[post._id]}
                   className="p-2 text-amber-500 hover:bg-amber-50 rounded-lg transition-colors"
                   title="AI Suggestions"
                >
                  <Sparkles size={20} />
                </button>
                <button
                  onClick={() => handleComment(post._id)}
                  className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <Send size={18} />
                </button>
              </div>
              
              {/* AI Suggestions */}
              {suggestions[post._id] && suggestions[post._id].length > 0 && (
                <div className="flex flex-wrap gap-2 animate-fadeIn">
                  {suggestions[post._id].map((sugg, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCommentText({ ...commentText, [post._id]: sugg })}
                      className="text-xs bg-amber-50 text-amber-700 px-3 py-1 rounded-full border border-amber-200 hover:bg-amber-100 transition-colors"
                    >
                      {sugg}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Feed;