import React, { useState, useEffect } from 'react';
import './SocialFeed.css';
import apiClient from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import { safeRender, safeRenderLocation } from '../../utils/safeRender';

const SocialFeed = () => {
  const { isAuthenticated } = useAuth();
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [newPost, setNewPost] = useState('');
  const [showCreatePost, setShowCreatePost] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchSocialFeed();
    }
  }, [activeTab, isAuthenticated]);

  const fetchSocialFeed = async () => {
    if (!isAuthenticated) return;
    
    try {
      setLoading(true);
      const response = await apiClient.get(`/social/feed?type=${activeTab}`);
      
      // Transform any location objects to strings to prevent React rendering errors
      const transformedData = response.data.data.map(item => ({
        ...item,
        author: item.author ? {
          ...item.author,
          location: typeof item.author.location === 'object' 
            ? `${item.author.location.city || ''}, ${item.author.location.state || ''}, ${item.author.location.country || ''}`.replace(/^,\s*|,\s*$/g, '')
            : item.author.location
        } : item.author
      }));
      
      setFeed(transformedData);
    } catch (error) {
      console.error('Error fetching social feed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId, postType) => {
    try {
      const endpoint = postType === 'forum_post' 
        ? `/forum/posts/${postId}/like`
        : `/success-stories/${postId}/like`;
      
      await apiClient.post(endpoint);
      
      // Update feed optimistically
      setFeed(feed.map(item => {
        if (item.id === postId) {
          const isLiked = item.isLikedByUser;
          return {
            ...item,
            likes: isLiked ? item.likes - 1 : item.likes + 1,
            isLikedByUser: !isLiked
          };
        }
        return item;
      }));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleShare = async (postId, postType) => {
    try {
      if (postType === 'success_story') {
        await apiClient.post(`/success-stories/${postId}/share`);
      }
      
      // Update share count
      setFeed(feed.map(item => {
        if (item.id === postId) {
          return { ...item, shares: item.shares + 1 };
        }
        return item;
      }));
      
      // Show share success message
      alert('Post shared successfully!');
    } catch (error) {
      console.error('Error sharing post:', error);
    }
  };

  const createNewPost = async () => {
    if (!newPost.trim() || newPost.trim().length < 10) {
      alert('Post content must be at least 10 characters long.');
      return;
    }

    try {
      // Create a meaningful title from the content or use a default
      const title = newPost.trim().length > 50 
        ? `${newPost.trim().substring(0, 50)}...`
        : newPost.trim().length >= 5 
        ? newPost.trim()
        : `Community Post - ${new Date().toLocaleDateString()}`;

      const response = await apiClient.post('/forum/posts', {
        title: title,
        content: newPost.trim(),
        category: 'general-discussion',
        tags: []
      });
      
      // Clear form and close modal
      setNewPost('');
      setShowCreatePost(false);
      
      // Add the new post to the beginning of the feed optimistically
      if (response.data && response.data.post) {
        const newFeedItem = {
          id: response.data.post._id,
          type: 'forum_post',
          title: response.data.post.title,
          content: response.data.post.content,
          author: response.data.post.author,
          createdAt: response.data.post.createdAt,
          likes: 0,
          isLikedByUser: false
        };
        setFeed(prev => [newFeedItem, ...prev]);
      }
      
      // Also refresh to ensure consistency
      await fetchSocialFeed();
      
    } catch (error) {
      console.error('Error creating post:', error);
      const errorMessage = error.response?.data?.message || 'Failed to create post';
      alert(`Error: ${errorMessage}`);
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const renderFeedItem = (item) => {
    const isForumPost = item.type === 'forum_post';
    const isSuccessStory = item.type === 'success_story';
    const isAchievement = item.type === 'achievement';

    return (
      <div key={`${item.type}-${item.id}`} className="feed-item">
        <div className="feed-header">
          <img 
            src={item.author?.profilePicture || '/default-avatar.png'}
            alt={safeRender(item.author?.name)}
            className="author-avatar"
          />
          <div className="author-info">
            <h4>{safeRender(item.author?.name)}</h4>
            <div className="post-meta">
              <span className="post-type">
                {isForumPost && '💬 Posted in Forum'}
                {isSuccessStory && '🏆 Shared Success Story'}
                {isAchievement && '🎉 Achievement Unlocked'}
              </span>
              <span className="post-time">{formatTimeAgo(item.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="feed-content">
          <h3>{safeRender(item.title)}</h3>
          <p>{safeRender(item.content || item.description)}</p>
          
          {isSuccessStory && item.careerTransition && (
            <div className="career-transition">
              <div className="transition-info">
                <span className="from-role">{safeRender(item.careerTransition.fromRole)}</span>
                <span className="arrow">→</span>
                <span className="to-role">{safeRender(item.careerTransition.toRole)}</span>
              </div>
              <div className="industry">{safeRender(item.industry)}</div>
            </div>
          )}

          {item.tags && item.tags.length > 0 && (
            <div className="post-tags">
              {item.tags.slice(0, 3).map(tag => (
                <span key={tag} className="tag">#{tag}</span>
              ))}
            </div>
          )}
        </div>

        <div className="feed-actions">
          <button 
            className={`action-btn like-btn ${item.isLikedByUser ? 'liked' : ''}`}
            onClick={() => handleLike(item.id, item.type)}
          >
            <span className="action-icon">👍</span>
            <span>{item.likes || 0}</span>
          </button>

          {(isForumPost || isSuccessStory) && (
            <button className="action-btn comment-btn">
              <span className="action-icon">💬</span>
              <span>{item.replies || item.comments || 0}</span>
            </button>
          )}

          {isSuccessStory && (
            <button 
              className="action-btn share-btn"
              onClick={() => handleShare(item.id, item.type)}
            >
              <span className="action-icon">🔗</span>
              <span>{item.shares || 0}</span>
            </button>
          )}

          <button className="action-btn views-btn">
            <span className="action-icon">👁️</span>
            <span>{item.views || 0}</span>
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="social-feed loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading social feed...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="social-feed">
      <div className="feed-header-section">
        <h2>🌟 Community Feed</h2>
        <p>Stay connected with your career community</p>
      </div>

      <div className="feed-controls">
        <div className="feed-tabs">
          <button 
            className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Posts
          </button>
          <button 
            className={`tab-btn ${activeTab === 'forum' ? 'active' : ''}`}
            onClick={() => setActiveTab('forum')}
          >
            Forum
          </button>
          <button 
            className={`tab-btn ${activeTab === 'stories' ? 'active' : ''}`}
            onClick={() => setActiveTab('stories')}
          >
            Success Stories
          </button>
          <button 
            className={`tab-btn ${activeTab === 'achievements' ? 'active' : ''}`}
            onClick={() => setActiveTab('achievements')}
          >
            Achievements
          </button>
        </div>

        <button 
          className="create-post-btn"
          onClick={() => setShowCreatePost(!showCreatePost)}
        >
          ✍️ Create Post
        </button>
      </div>

      {showCreatePost && (
        <div className="create-post-form">
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="Share something with the community..."
            rows={4}
          />
          <div className="form-actions">
            <button 
              className="cancel-btn"
              onClick={() => setShowCreatePost(false)}
            >
              Cancel
            </button>
            <button 
              className="post-btn"
              onClick={createNewPost}
              disabled={!newPost.trim()}
            >
              Post
            </button>
          </div>
        </div>
      )}

      <div className="feed-content">
        {feed.length === 0 ? (
          <div className="empty-feed">
            <div className="empty-icon">📭</div>
            <h3>No posts yet</h3>
            <p>Be the first to share something with the community!</p>
          </div>
        ) : (
          <div className="feed-list">
            {feed.map(renderFeedItem)}
          </div>
        )}
      </div>

      <div className="load-more">
        <button className="load-more-btn">
          Load More Posts
        </button>
      </div>
    </div>
  );
};

export default SocialFeed;