# Cemanes_IndustryElective_Lab11_ForumApp
a forum app with live fetching and posting.

## Setup & Running

1. Clone the repo and enter the app directory
```bash
    git clone https://github.com/kfc-emanes/Cemanes_IndustryElective_Lab11_ForumApp
    cd forum-app
```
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
| :--- | :---: | :---: | ---: |
| Fetch Paginated Posts | forumGetPosts.php | `GET` | page (integer) |