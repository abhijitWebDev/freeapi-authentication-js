# FreeAPI Authentication App

A simple frontend authentication app built with vanilla JavaScript and Tailwind CSS, using the [FreeAPI](https://freeapi.app) authentication endpoints.

## Features

- User registration with username, email, password, and role
- User login with JWT token stored in `localStorage`
- Logout with token cleared on success
- Profile page showing current user details (name, email, role, verified status, join date)
- Session persistence — stays logged in on page refresh
- Loading states on all async actions
- Inline success and error messages

## Tech Stack

- HTML, CSS, Vanilla JavaScript
- [Tailwind CSS](https://tailwindcss.com) via CDN
- [FreeAPI](https://freeapi.app) — Authentication Module

## API Endpoints Used

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/users/register` | Create a new account |
| `POST` | `/api/v1/users/login` | Login and receive access token |
| `POST` | `/api/v1/users/logout` | Logout and invalidate session |
| `GET`  | `/api/v1/users/current-user` | Fetch logged-in user details |

## Project Structure

```
freeapi-authentication-js/
├── index.html   # UI — auth forms + profile view
└── app.js       # All auth logic and API calls
```

## Running Locally

No install or build step required. Just open `index.html` in a browser, or use a local server:

```bash
npx serve .
# or
python3 -m http.server
```

## Live Demo

[https://freeapi-authentication-js.vercel.app/](https://freeapi-authentication-js.vercel.app/)

## Deployment

Deploy to Vercel by importing the repository. No configuration needed — Vercel auto-detects it as a static site.

## Screenshots

> Register → Login → Profile

![Auth flow](https://placehold.co/800x400?text=Register+%7C+Login+%7C+Profile)
