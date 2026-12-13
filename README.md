# Team Task Tracker

make an app for task tracker for my daily tasks between my team and management

This project was built with [Lovable](https://lovable.dev).

## Executive Operations & Task Management

A focused task system for executive operations: one master task table, a dashboard, category pages, My Tasks,
activity history, calendar, reports (Excel and PDF export), settings and an Excel import wizard.

- **Data layer:** uses Supabase automatically once the schema in [`docs/database`](docs/database/README.md) is applied;
  until then it runs on browser-only storage. Read that file before relying on it for shared use.
- **Sign-in:** email and password with Supabase (roles: admin, manager, user); a profile picker in local mode.
- **Tests:** `npm test` covers flags, task codes, status logic, history, roles, search and the import.

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/27cd08c1-6378-4b2b-b008-030c06798948).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
