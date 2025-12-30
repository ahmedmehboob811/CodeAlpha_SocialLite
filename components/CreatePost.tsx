import React, { useState } from 'react';
import { Wand2, Send } from 'lucide-react';
import { api } from '../services/storage';
import { geminiService } from '../services/gemini';
import { User } from '../types';

interface CreatePostProps {
  user: User;
  onPostCreated: () => void;
}

const CreatePost: React.FC<CreatePostProps> = ({ user, onPostCreated }) => {
  const [content, setContent] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isPosting, setIsPosting] = useState(false);

  const handleEnhance = async () => {
    if (!content.trim()) return;
    setIsEnhancing(true);
    const enhanced = await geminiService.enhancePost(content);
    setContent(enhanced);
    setIsEnhancing(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsPosting(true);
    const res = await api.createPost(user._id, user.username, content);
    if (res.success) {
      setContent('');
      onPostCreated();
    }
    setIsPosting(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">Create New Post</h3>
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full p-4 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none h-32 text-slate-700"
            placeholder="What's on your mind?"
          />
          <button
            type="button"
            onClick={handleEnhance}
            disabled={isEnhancing || !content.trim()}
            className="absolute bottom-3 right-3 flex items-center gap-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors disabled:opacity-50"
            title="Enhance with AI"
          >
            <Wand2 size={14} />
            {isEnhancing ? 'Enhancing...' : 'AI Polish'}
          </button>
        </div>

        <div className="flex justify-end mt-4">
          <button
            type="submit"
            disabled={isPosting || !content.trim()}
            className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50"
          >
            <Send size={18} />
            {isPosting ? 'Posting...' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;