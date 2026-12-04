import { useEffect, useState } from 'react';
import './App.css';

// Helper for PHP $_POST endpoints
const postForm = async (endpoint, paramsObj) => {
  const body = new URLSearchParams();
  Object.entries(paramsObj).forEach(([k, v]) => body.append(k, String(v)));

  const res = await fetch(`/api/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  const text = (await res.text()).trim();
  if (text === 'false' || !text) return false;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

export default function App() {
  // Auth state
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authMsg, setAuthMsg] = useState('');

  // Forum state
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [newPostText, setNewPostText] = useState('');
  const [replyInputs, setReplyInputs] = useState({});

  // 1. GET forumGetPosts.php?page=<int>
  const fetchPosts = async (targetPage = page) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/forumGetPosts.php?page=${targetPage}`);
      const data = await res.json();
      setPosts(Array.isArray(data) ? data : []);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(page);
  }, [page]);

  // 2 & 3. POST forumLogin.php / forumCreateUser.php
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthMsg('');
    if (!username.trim() || !password.trim()) {
      setAuthMsg('Enter both username and password.');
      return;
    }

    const endpoint = authMode === 'login' ? 'forumLogin.php' : 'forumCreateUser.php';
    const result = await postForm(endpoint, {
      username: username.trim(),
      password: password.trim(),
    });

    // Handle false, { success: false }, { user: {...} }, or direct user object { id, username }
    if (!result || result.success === false) {
      setAuthMsg(
        authMode === 'login'
          ? 'Invalid credentials. Try again or register.'
          : 'Could not create user.'
      );
      return;
    }

    const userObj = result.user ? result.user : result;
    if (!userObj.id) {
      setAuthMsg('Unexpected response from server.');
      return;
    }

    setUser({
      id: userObj.id,
      username: userObj.username || username.trim(),
    });
    setUsername('');
    setPassword('');
  };

  // 4. POST forumNewPost.php (id, post)
  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!user || !newPostText.trim()) return;

    const res = await postForm('forumNewPost.php', {
      id: user.id,
      post: newPostText.trim(),
    });

    if (res && res.success !== false) {
      setNewPostText('');
      setPage(1);
      fetchPosts(1);
    }
  };

  // 5. GET forumDeletePost.php?id=<post_id>
  const handleDeletePost = async (postId) => {
    const res = await fetch(`/api/forumDeletePost.php?id=${postId}`);
    const data = await res.json();
    if (data && data.success) {
      fetchPosts(page);
    }
  };

  // 6. POST forumReplyPost.php (user_id, post_id, reply)
  const handleReplySubmit = async (e, postId) => {
    e.preventDefault();
    const text = (replyInputs[postId] || '').trim();
    if (!user || !text) return;

    const res = await postForm('forumReplyPost.php', {
      user_id: user.id,
      post_id: postId,
      reply: text,
    });

    if (res && res.success !== false) {
      setReplyInputs((prev) => ({ ...prev, [postId]: '' }));
      fetchPosts(page);
    }
  };

  // 7. GET forumDeleteReply.php?id=<reply_id>
  const handleDeleteReply = async (replyId) => {
    const res = await fetch(`/api/forumDeleteReply.php?id=${replyId}`);
    const data = await res.json();
    if (data && data.success) {
      fetchPosts(page);
    }
  };

  return (
    <div className="forum-shell">
      <header className="top-bar">
        <div>
          <h1>Forum App</h1>
          <p className="subtitle">Post threads, reply to discussions, and manage entries.</p>
        </div>

        {user && (
          <div className="user-bar">
            <span>
              Signed in as <strong>{user.username}</strong> (ID: {user.id})
            </span>
            <button type="button" className="btn btn-outline" onClick={() => setUser(null)}>
              Logout
            </button>
          </div>
        )}
      </header>

  {/* Auth Panel (when logged out) */}
      {!user ? (
        <section className="card auth-card">
          <div className="tab-row">
            <button
              type="button"
              className={`tab-btn ${authMode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setAuthMode('login');
                setAuthMsg('');
              }}
            >
              Login
            </button>
            <button
              type="button"
              className={`tab-btn ${authMode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setAuthMode('register');
                setAuthMsg('');
              }}
            >
              Create User
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="stack-form">
            <input
              type="text"
              placeholder="Username (First Name)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input"
            />
            <input
              type="password"
              placeholder="Password (Last Name)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
            />
            {authMsg && <p className="error-text">{authMsg}</p>}
            <button type="submit" className="btn btn-primary">
              {authMode === 'login' ? 'Sign In' : 'Register & Sign In'}
            </button>
          </form>
        </section>
      ) : (
  /* Create New Post */
        <section className="card">
          <h3>Create a New Post</h3>
          <form onSubmit={handleCreatePost} className="stack-form">
            <textarea
              rows={3}
              placeholder="Write something to post..."
              value={newPostText}
              onChange={(e) => setNewPostText(e.target.value)}
              className="input"
            />
            <button type="submit" className="btn btn-primary">
              Publish Post
            </button>
          </form>
        </section>
      )}

      {/* Pagination Controls */}
      <div className="pagination-bar">
        <button
          type="button"
          className="btn btn-outline"
          disabled={page <= 1 || loading}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          ← Previous
        </button>
        <span>
          Page <strong>{page}</strong>
        </span>
        <button
          type="button"
          className="btn btn-outline"
          disabled={loading || posts.length === 0}
          onClick={() => setPage((p) => p + 1)}
        >
          Next →
        </button>
      </div>

      {/* Posts Feed */}
      {loading ? (
        <p className="muted">Loading posts...</p>
      ) : posts.length === 0 ? (
        <div className="card empty-state">No posts found on page {page}.</div>
      ) : (
        <div className="posts-list">
          {posts.map((item) => {
            const replies = Array.isArray(item.reply) ? item.reply : [];
            const isPostOwner = user && String(user.id) === String(item.uid);

            return (
              <article key={item.id} className="card post-card">
                <div className="post-header">
                  <div>
                    <strong>{item.user || `User #${item.uid}`}</strong>
                    <span className="muted"> • Post #{item.id}</span>
                    {item.date && <span className="muted"> • {item.date}</span>}
                  </div>
                  {isPostOwner && (
                    <button
                      type="button"
                      className="btn-danger-sm"
                      onClick={() => handleDeletePost(item.id)}
                    >
                      Delete Post
                    </button>
                  )}
                </div>

                <p className="post-body">{item.post}</p>

                {/* Replies Section */}
                <div className="replies-box">
                  <h4>Replies ({replies.length})</h4>

                  {replies.map((rep) => {
                    const isReplyOwner = user && String(user.id) === String(rep.uid);
                    return (
                      <div key={rep.id} className="reply-item">
                        <div>
                          <strong>{rep.user || `User #${rep.uid}`}: </strong>
                          <span>{rep.reply}</span>
                        </div>
                        {isReplyOwner && (
                          <button
                            type="button"
                            className="btn-danger-sm"
                            onClick={() => handleDeleteReply(rep.id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    );
                  })}

                  {user && (
                    <form
                      onSubmit={(e) => handleReplySubmit(e, item.id)}
                      className="reply-form"
                    >
                      <input
                        type="text"
                        placeholder="Write a reply..."
                        value={replyInputs[item.id] || ''}
                        onChange={(e) =>
                          setReplyInputs((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        className="input"
                      />
                      <button type="submit" className="btn btn-primary">
                        Reply
                      </button>
                    </form>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}