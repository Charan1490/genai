import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  ThumbsUp, 
  Users, 
  Clock, 
  Plus,
  Search,
  Filter,
  Send,
  Heart
} from 'lucide-react';
import { forumAPI } from '../services/apiClient';
import { safeRender } from '../utils/safeRender';

const Forum = () => {
  // Default categories to prevent empty states
  const defaultCategories = [
    { _id: '1', name: 'general', displayName: 'General Discussion' },
    { _id: '2', name: 'career-advice', displayName: 'Career Advice' },
    { _id: '3', name: 'job-search', displayName: 'Job Search' },
    { _id: '4', name: 'interview-tips', displayName: 'Interview Tips' },
    { _id: '5', name: 'skill-development', displayName: 'Skill Development' }
  ];

  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState(defaultCategories);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [createLoading, setCreateLoading] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    category: 'general'
  });

  useEffect(() => {
    fetchForumData();
  }, [selectedCategory, searchQuery]);

  const fetchForumData = async () => {
    try {
      setLoading(true);
      const [categoriesRes, postsRes] = await Promise.all([
        forumAPI.getCategories().catch(() => ({ data: [] })),
        forumAPI.getPosts({ 
          category: selectedCategory !== 'all' ? selectedCategory : undefined,
          search: searchQuery || undefined
        }).catch(() => ({ data: { posts: [] } }))
      ]);
      
      // Safely handle categories response - merge with defaults
      const categoriesData = categoriesRes?.data?.categories || categoriesRes?.data || [];
      const validCategories = Array.isArray(categoriesData) ? categoriesData : [];
      // Use API data if available, otherwise fall back to defaults
      setCategories(validCategories.length > 0 ? validCategories : defaultCategories);
      
      // Safely handle posts response
      const postsData = postsRes?.data?.posts || postsRes?.data || [];
      setPosts(Array.isArray(postsData) ? postsData : []);
    } catch (error) {
      console.error('Error fetching forum data:', error);
      // Set fallback data to prevent crashes
      setCategories(defaultCategories);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const createPost = async (e) => {
    e.preventDefault();
    if (createLoading) return; // Prevent double submission
    
    try {
      setCreateLoading(true);
      console.log('Creating post with data:', newPost);
      
      const response = await forumAPI.createPost(newPost);
      console.log('Post creation response:', response.data);
      
      // Clear form and close modal
      setNewPost({ title: '', content: '', category: 'general' });
      setShowCreatePost(false);
      
      // Add the new post to the beginning of the posts array optimistically
      if (response.data && response.data.data && response.data.data.post) {
        const newPostData = response.data.data.post;
        setPosts(prev => [newPostData, ...prev]);
        console.log('Post added to local state:', newPostData);
      }
      
      // Also refresh to ensure consistency
      await fetchForumData();
      
      alert('Post created successfully!');
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Failed to create post: ' + (error.response?.data?.message || error.message));
    } finally {
      setCreateLoading(false);
    }
  };

  const likePost = async (postId) => {
    try {
      await forumAPI.likePost(postId);
      // Update post likes locally
      setPosts(prev => prev.map(post => 
        post._id === postId 
          ? { ...post, likes: (post.likes || 0) + 1, isLiked: true }
          : post
      ));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Community Forum</h1>
            <p className="text-gray-600">Connect, discuss, and learn with fellow students</p>
          </div>
          <button
            onClick={() => setShowCreatePost(true)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Post
          </button>
        </div>

        {/* Search and Filters */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search discussions..."
                  className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="md:w-48">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Categories</option>
                {Array.isArray(categories) && categories.map(category => (
                  <option key={category._id || category.name} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Create Post Modal */}
        {showCreatePost && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Create New Post</h2>
                <form onSubmit={createPost} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={newPost.category}
                      onChange={(e) => setNewPost(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {Array.isArray(categories) && categories.map(category => (
                        <option key={category._id || category.name} value={category.name}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={newPost.title}
                      onChange={(e) => setNewPost(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="What would you like to discuss?"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                    <textarea
                      value={newPost.content}
                      onChange={(e) => setNewPost(prev => ({ ...prev, content: e.target.value }))}
                      placeholder="Share your thoughts, questions, or experiences..."
                      rows={6}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowCreatePost(false)}
                      className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Post
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Forum Posts */}
        <div className="space-y-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Loading discussions...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-white p-8 rounded-lg shadow-md text-center">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No discussions found</h3>
              <p className="text-gray-600 mb-4">Be the first to start a conversation!</p>
              <button
                onClick={() => setShowCreatePost(true)}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create First Post
              </button>
            </div>
          ) : (
            Array.isArray(posts) && posts.map(post => (
              <div key={post._id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        {post.category}
                      </span>
                      <span className="text-xs text-gray-500">•</span>
                      <div className="flex items-center text-xs text-gray-500">
                        <Clock className="h-3 w-3 mr-1" />
                        {formatDate(post.createdAt)}
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{post.title}</h3>
                    <p className="text-gray-700 mb-4 line-clamp-3">{post.content}</p>
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="h-4 w-4 mr-1" />
                      <span className="mr-4">by {safeRender(post.author?.firstName, 'Anonymous')} {safeRender(post.author?.lastName, '')}</span>
                      <MessageSquare className="h-4 w-4 mr-1" />
                      <span className="mr-4">{post.replies?.length || 0} replies</span>
                      <ThumbsUp className="h-4 w-4 mr-1" />
                      <span>{post.likes || 0} likes</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t">
                  <button
                    onClick={() => likePost(post._id)}
                    disabled={post.isLiked}
                    className={`inline-flex items-center px-3 py-1.5 rounded-md text-sm transition-colors ${
                      post.isLiked 
                        ? 'bg-red-50 text-red-700' 
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Heart className={`h-4 w-4 mr-1 ${post.isLiked ? 'fill-current' : ''}`} />
                    {post.isLiked ? 'Liked' : 'Like'}
                  </button>
                  
                  <button className="inline-flex items-center px-3 py-1.5 bg-blue-50 text-blue-700 rounded-md text-sm hover:bg-blue-100 transition-colors">
                    <MessageSquare className="h-4 w-4 mr-1" />
                    Reply
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Load More */}
        {posts.length > 0 && (
          <div className="text-center mt-8">
            <button className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors">
              Load More Discussions
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Forum;