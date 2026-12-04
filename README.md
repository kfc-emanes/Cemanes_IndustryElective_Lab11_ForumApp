# Cemanes_IndustryElective_Lab11_ForumApp
a forum app with live fetching and posting.

## Setup & Running

1. Clone the repo and enter the app directory
```bash
    git clone https://github.com/kfc-emanes/Cemanes_IndustryElective_Lab11_ForumApp
    cd forum-app
```
if cd forum-app doesn't work, try `cd Cemanes_IndustryElective_Lab11_ForumApp/forum-app`.

As usual, you can extract the folder, open with vs code, and head to the next step.

2. Install dependencies and run
```bash
    npm install
    npm run dev
```

3. Browser, http://localhost:5173/, or ctrl + left click.

## Info about the Activity

All the requests go through Vite's /api proxy (vite.config.js -> http://hyeumine.com) to avoid browser CORS (Cross Origin Resource Sharing) errors.

The `POST` Requests send `application/x-www-form-urlencoded` bodies via `URLSearchParams` so PHP's `$_POST` parses parameters properly.

| Feature | Endpoint | Method | Parameters |
| :---: | :---: | :---: | :---: |
| Fetch Paginated Posts | forumGetPosts.php | `GET` | page (integer) |
| Register User | forumCreateUser.php | `POST` | username, password |
| Sign In | forumLogin.php | `POST` | username, password |
| Create New Post | forumNewPost.php | `POST` | id (user ID), post (text) |
| Delete Post | forumDeletePost.php | `GET` | id (post ID) |
| Reply to Post | forumReplyPost.php | `POST` | user_id, post_id, reply (text) |
| Delete Reply | forumDeleteReply.php | `GET` | id (reply ID) |

## Key Features

Auth : Credentials are validated against forumLogin.php, or registers a new account via forumCreateUser.php, storing the active user's `id` and `username` in React state.

Paginated Feed (forumGetPosts.php) : Loads posts by page number using useEffect whenever page changes.

Post & Reply : Signed-in users can publish new posts, reply under any thread, and delete their own posts or replies (String(user.id) === String(item.uid)), automatically refeshing the page after