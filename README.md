# TaskFlow — Task Manager

A responsive single-page task management app built with React, Vite and React Router.

## Run locally

1. Install **Node.js (LTS)** from https://nodejs.org/
2. Extract this ZIP and open the extracted `task-manager-app` folder in VS Code.
3. Open the VS Code terminal in that folder and run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL printed by Vite (usually http://localhost:5173).

## Demo login

- Username: `student`
- Password: `task123`

This is a basic front-end protected route for assignment demonstration only. It is not production authentication.

## Features

- Dashboard with task statistics and recent tasks
- Create, view, edit, close/reopen and delete tasks
- Search and filter by status, priority and category
- Completed Tasks page
- Dynamic task detail route: `/tasks/:id`
- Navigation with React Router
- Basic protected routes (Tasks, Add Task, Completed Tasks, Task Details)
- Automatically generated raised date/time
- Due date defaults to **28 Aug 2026**
- Browser `localStorage` persistence
- Responsive layout

## Routes

| Route | Page |
|---|---|
| `/` | Dashboard |
| `/login` | Login |
| `/tasks` | Tasks |
| `/tasks/new` | Add Task |
| `/tasks/:id` | Task Details |
| `/completed` | Completed Tasks |

## Deploy

### Vercel
1. Push the extracted project to a GitHub repository.
2. Import the repository at https://vercel.com/new
3. Framework preset: **Vite**; build command: `npm run build`; output directory: `dist`.
4. Deploy.

### Netlify
1. Push the project to GitHub and import it at https://app.netlify.com/
2. Build command: `npm run build`; publish directory: `dist`.
3. This project includes `public/_redirects` so React Router routes work on refresh.

### GitHub Pages
Use Vercel or Netlify for the easiest deployment. GitHub Pages needs an additional SPA fallback configuration.

## Notes
- The due date is initialized to 2026-08-28 as specified in the assignment. Since that date may be in the past, you can change it while adding or editing a task.
- Tasks are stored in the current browser only. There is no backend/database in this assignment version.
