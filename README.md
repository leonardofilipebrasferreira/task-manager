# Task Manager

A small, complete task manager: each person has their own account and can organise tasks by category and due date.

Built with **React**, **TypeScript**, **Node.js (Express)** and **SQLite**, with no extra libraries for authentication.

**Live demo:** _link coming soon_

![Task list](docs/tarefas.png)

## Features

- **Accounts** – sign up and log in; each person only sees their own tasks
- **Strong passwords** – 8+ characters, upper and lower case, a number and a symbol, checked live while typing
- **Categories** – Personal, Work, Gym, Food, Health, each with its own colour and a filter
- **Due dates** – "Today" and "Tomorrow" in blue, overdue tasks in red, list sorted by date
- **Check and uncheck** – the circle works as a toggle

## Why I built it this way

I wanted a project small enough to understand line by line, but with the pieces a real app needs: a screen, a server, rules and storage.

**The structure** is four layers, each with one job:

```mermaid
flowchart LR
  A["Screen<br/>App.tsx · Entrar.tsx"] -->|"fetch /tarefas, /contas"| B["Server<br/>servidor.ts"]
  B --> C["Rules<br/>tarefas.ts · contas.ts"]
  C --> D["Storage<br/>armazenamento.ts"]
  D --> E[("SQLite<br/>tarefas.db")]
```

| File | Job |
|---|---|
| `src/web/App.tsx`, `Entrar.tsx` | What the user sees (React) |
| `src/servidor.ts` | Receives requests, validates input, checks the session |
| `src/tarefas.ts`, `src/contas.ts` | The rules: tasks, sign up, log in, sessions |
| `src/armazenamento.ts` | The only file that talks to the database |
| `src/categorias.ts`, `src/palavraPasse.ts` | Small lists shared by the screen and the server |

**Choices and alternatives I set aside:**

- **SQLite (built into Node) instead of PostgreSQL** – one file, nothing to install. If the app grew to many users at the same time, I would move to PostgreSQL; only `armazenamento.ts` would change.
- **`node:crypto` instead of an auth library** – I wanted to understand exactly how passwords and sessions are protected. In a larger team I would use a tested library such as Passport or Auth.js.
- **Cookie sessions instead of JWT** – the cookie is `HttpOnly`, so page code cannot read it, and logging out really ends the session on the server.
- **Shared files for categories and password rules** – the screen and the server need the same lists. The screen cannot import `tarefas.ts`, because that would pull the database into the browser.

## Security

- Emails are unique (the database enforces it) and stored in lower case.
- Passwords are never stored: each one gets a random salt and is hashed with `scrypt`.
- Sessions use a random token in an `HttpOnly` cookie; the database only keeps a SHA-256 fingerprint of it.
- Every task query includes `AND utilizador_id = ?`, so nobody can read or change someone else's tasks.
- The server re-checks every rule (password strength, category, date). It never trusts the screen alone.
- Login errors say "email or password wrong" without saying which one.

## What would change if…

- **…many people used it at once?** Move from SQLite to PostgreSQL (only `armazenamento.ts` changes).
- **…I wanted reminders?** Add a daily job that finds tasks due tomorrow and sends an email (next step).
- **…I wanted a mobile app?** The server already speaks JSON, so a React Native app could reuse it.

## Run it locally

Requires **Node.js 22.13 or newer**.

```bash
npm install
npm run servidor   # server on http://localhost:3000
npm run web        # screen on http://localhost:5173
npm test           # tests
```

## Tests

`npm test` runs tests with Node's built-in test runner, using an in-memory database:

- the same email cannot sign up twice
- you only log in with the right password
- each person only sees and deletes their own tasks
- a session stops working after logging out
- weak passwords are rejected

## Author

**Leonardo Ferreira** – Junior Front-End Developer
[LinkedIn](https://www.linkedin.com/in/leonardo-ferreira-947822295/) · [GitHub](https://github.com/leonardofilipebrasferreira)
