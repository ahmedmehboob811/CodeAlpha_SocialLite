import React, { useEffect, useState } from 'react';
import { User } from '../types';
import { api } from '../services/storage';
import { geminiService } from '../services/gemini';
import { Wand2, User as UserIcon, Calendar } from 'lucide-react';

interface ProfileProps {
  user: User;
  onUpdate: (user: User) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onUpdate }) => {
  const [bio, setBio] = useState(user.bio || '');
  const [keywords, setKeywords] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    setBio(user.bio || '');
  }, [user]);

  const handleSaveBio = async () => {
    const res = await api.updateUser(user._id, { bio });
    if (res.success && res.data) {
      onUpdate(res.data);
      setIsEditing(false);
    }
  };

  const handleGenerateBio = async () => {
    if (!keywords.trim()) return;
    setIsGenerating(true);
    const newBio = await geminiService.generateBio(user.username, keywords);
    setBio(newBio);
    setIsGenerating(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 h-32"></div>
      
      <div className="px-6 pb-6 relative">
        <div className="absolute -top-12 left-6">
          <div className="w-24 h-24 rounded-full bg-white p-1 shadow-lg">
            <div className="w-full h-full rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-3xl font-bold">
              {user.username.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>

        <div className="pt-16">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">{user.username}</h2>
              <p className="text-slate-500 flex items-center gap-1 text-sm mt-1">
                <Calendar size={14} /> Joined {new Date(user.createdAt).toLocaleDateString()}
              </p>
            </div>
            {!isEditing && (
              <button 
                onClick={() => setIsEditing(true)}
                className="text-sm border border-slate-300 px-4 py-1.5 rounded-full hover:bg-slate-50 transition-colors"
              >
                Edit Profile
              </button>
            )}
          </div>

          <div className="flex gap-6 mb-6 text-sm">
            <div className="text-slate-700"><span className="font-bold text-slate-900">{user.following.length}</span> Following</div>
            <div className="text-slate-700"><span className="font-bold text-slate-900">{user.followers.length}</span> Followers</div>
          </div>

          {isEditing ? (
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3">
              <label className="block text-sm font-medium text-slate-700">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                rows={3}
                placeholder="Tell us about yourself..."
              />
              
              <div className="flex gap-2 items-center pt-2 border-t border-slate-200">
                <input
                  type="text"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="Keywords for AI (e.g., Tech, Coffee)"
                  className="flex-1 px-3 py-1.5 text-sm border border-slate-300 rounded-md"
                />
                <button
                  onClick={handleGenerateBio}
                  disabled={isGenerating || !keywords.trim()}
                  className="flex items-center gap-1.5 text-xs bg-indigo-50 text-indigo-600 px-3 py-2 rounded-md hover:bg-indigo-100"
                >
                  <Wand2 size={14} />
                  {isGenerating ? 'Magic...' : 'AI Generate'}
                </button>
              </div>

              <div className="flex justify-end gap-2 mt-2">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="text-sm text-slate-500 px-3 py-1.5"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveBio}
                  className="text-sm bg-indigo-600 text-white px-4 py-1.5 rounded-md hover:bg-indigo-700"
                >
                  Save Profile
                </button>
              </div>
            </div>
          ) : (
            <div className="text-slate-600 leading-relaxed">
              {user.bio || "No bio yet."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;