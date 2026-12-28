# Daybook

A responsive journal and task manager that runs entirely in the browser.

[![Live demo](https://img.shields.io/badge/Live_demo-Vercel-000000?logo=vercel&logoColor=white)](https://daybook-gamma-livid.vercel.app)
[![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![TypeScript 7](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![React Router 8](https://img.shields.io/badge/React_Router-8-CA4245?logo=reactrouter&logoColor=white)](https://reactrouter.com)

![Daybook journal in the light theme, with the entry list, mood check-in and last seven days](docs/screenshots/journal-light.png)

## Table of Contents

- [Project Overview](#project-overview)
- [Live Demo](#live-demo)
- [Key Features](#key-features)
- [Application Screenshots](#application-screenshots)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Development Workflow](#development-workflow)
- [Project Structure](#project-structure)
- [Dependencies](#dependencies)
- [Prerequisites](#prerequisites)
- [Installation and Setup](#installation-and-setup)
- [Available Scripts](#available-scripts)
- [Deployment](#deployment)
- [Data Storage and Privacy](#data-storage-and-privacy)
- [Technical Challenges and Solutions](#technical-challenges-and-solutions)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)
- [Acknowledgments](#acknowledgments)

## Project Overview

Daybook combines a daily journal and a todo list in one app. It is for people who want to record how a day went and keep track of what needs doing, without creating an account.

| Problem | How Daybook addresses it |
|---|---|
| Journals and task lists often live in separate apps | Both share one interface, one set of controls and one storage layer |
| Writing something every day takes effort | A mood on its own is a valid entry, and every field is optional |
| Unfinished writing is easily lost | Drafts save on every change and survive a refresh |
| Personal notes usually require an account | Entries and tasks stay in the browser, with no sign-up or backend |

## Live Demo

- **Application:** <https://daybook-gamma-livid.vercel.app>
- **Source code:** <https://github.com/streeter-phelps/daybook>

The demo opens empty. Choose **Load sample data** to fill it with example entries and tasks. Anything you add is saved only in your own browser.

## Key Features

### Journal

- **Mood check-in:** choosing one of five moods starts today's entry with that mood set.
- **Entry details:** title, text, mood, energy, hours of sleep, one good thing, tags and date. Past days can be filled in; future dates are rejected.
- **Autosaved drafts:** new entries and edits to saved entries are kept as drafts until they are saved or discarded.
- **Last 7 days:** a strip shows each day's mood and links to that day's entry, or to a new one.
- **History:** entries are grouped by month, with text search and filters for mood and tag.

### Tasks

- **Quick add:** a title with an optional due date and priority, including shortcuts for today and tomorrow.
- **In-place editing:** title, notes, due date, priority and tags.
- **Grouping:** active tasks appear under Overdue, Today, Upcoming and No date, with higher priority first within the same date.
- **Filters:** status, due date, priority, tag and text search can be combined.
- **Completed tasks:** shown in their own section, muted and struck through, with a completion time and a bulk clear action.

### Across the app

- **Light and dark themes:** follows the system setting until the user chooses one, then remembers the choice.
- **Responsive layout:** three panes on wide screens, an icon sidebar on tablets, and a single pane with bottom tabs on phones.
- **Undo:** available for 10 seconds after deleting an entry, discarding a draft, or completing, deleting or clearing tasks.
- **Sample data:** one click fills empty sections with example content, and another removes it without affecting anything the user wrote.
- **Filters in the URL:** results survive a refresh and the Back button.
- **Keyboard and screen reader support:** visible focus styles, labelled controls, a skip link, status messages, <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>S</kbd> to save a journal entry, and <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Enter</kbd> to save an entry or a task edit.

## Application Screenshots

All content shown is sample data.

### Journal

| Reading an entry (dark) | Editing an entry (light) |
|---|---|
| ![Journal entry open beside the entry list in the dark theme](docs/screenshots/entry-dark.png) | ![Entry editor with mood, energy, sleep, date and tag fields in the light theme](docs/screenshots/editor-light.png) |

### Task management

| Light theme | Dark theme |
|---|---|
| ![Task list grouped by due date in the light theme](docs/screenshots/todo-light.png) | ![Task list grouped by due date in the dark theme](docs/screenshots/todo-dark.png) |

### Mobile

<p>
  <img src="docs/screenshots/mobile-journal-light.png" alt="Journal on a phone-sized screen in the light theme" width="260">
  <img src="docs/screenshots/mobile-todo-dark.png" alt="Task list on a phone-sized screen in the dark theme" width="260">
</p>

## Technology Stack

| Area | Technology | Use |
|---|---|---|
| Language | TypeScript | Application code, type-checked in strict mode |
| User interface | React | Components and rendering |
| Routing | React Router | Client-side routes and URL-based filters |
| Styling | Plain CSS | Custom properties, grid, `light-dark()` and container queries in one stylesheet |
| Icons and font | Lucide, Figtree | Interface icons and a font bundled with the app |
| Build tool | Vite | Development server and production bundle |
| Storage | Web Storage API | Saves data in the browser's `localStorage` |
| Version control | Git and GitHub | Source history and hosting |
| Hosting | Vercel | Builds and serves the static site |

There is no backend, database, CSS framework or state management library.

## System Architecture

Daybook is a client-side single-page application. Pages read from small typed stores, and the stores are the only code that reads or writes journal and task data.

```mermaid
flowchart TB
    user(["User"]) --> router["React Router<br/>src/App.tsx"]
    router --> layout["Layout, Sidebar and Toast<br/>src/components"]

    subgraph pages["Pages: src/pages"]
        journalPages["Journal pages<br/>list, overview, entry, editor"]
        todoPage["Todo page"]
    end

    layout --> journalPages
    layout --> todoPage

    subgraph stores["Stores"]
        journalStore["Journal store<br/>entries and drafts"]
        taskStore["Task store"]
        themeStore["Theme store"]
        noticeStore["Notice store<br/>messages and undo"]
    end

    journalPages <--> journalStore
    todoPage <--> taskStore
    layout <--> themeStore
    journalStore --> noticeStore
    taskStore --> noticeStore
    noticeStore --> layout

    journalPages <--> url["URL search parameters<br/>filters"]
    todoPage <--> url

    journalStore <--> helpers["Storage helpers<br/>src/shared/storage.ts"]
    taskStore <--> helpers
    helpers <--> local[("Browser localStorage")]
    themeStore <--> local
```

### Routing

| Route | Screen |
|---|---|
| `/journal` | Mood check-in and last 7 days, beside the entry list |
| `/journal/new` | New entry; `?date=YYYY-MM-DD` selects a past day |
| `/journal/:id` | Read an entry |
| `/journal/:id/edit` | Edit an entry |
| `/todo` | Task list |
| Any other path | Redirects to `/journal` |

The journal routes are nested under `JournalLayout`, so the entry list and its filters stay in place while the open entry changes.

### State management

| State | Where it lives |
|---|---|
| Entries, drafts, tasks, theme and notices | Small observable stores created by `createStore`, read through React's `useSyncExternalStore` |
| Search text and filters | URL search parameters, through the `useFilters` hook |
| Form input | Local component state |

### Data persistence

1. A store parses and validates the saved JSON when the app loads.
2. Before each change, it reads the latest saved data again, so another open tab's changes are included.
3. It writes the result and updates the interface only if the browser accepted the write.
4. Other open tabs update through the browser's `storage` event.

## Development Workflow

```mermaid
flowchart TB
    setup["Set up project<br/>Vite, React, TypeScript"] --> build["Implement feature"]
    build --> check["Type-check and build<br/>npm run build"]
    check --> verify["Check behaviour<br/>in a browser"]
    verify -->|"Issue found"| build
    verify -->|"Works as expected"| commit["Commit and push<br/>to GitHub"]
    commit --> deploy["Deploy with<br/>Vercel CLI"]
    deploy --> live["Check the live site"]
```

1. **Initialization:** the project started as a Vite, React and TypeScript app with two placeholder sections.
2. **Implementation:** the journal came first, then tasks. Storage, filters and dates were moved into `src/shared` once both sections needed them. A redesign then added the multi-pane layout and theme switch.
3. **Testing:** `npm run build` type-checks the code. During development, temporary scripts drove Microsoft Edge through the main features and checked the main pages in both themes at seven widths from 320 to 1920 pixels. Those scripts are not in this repository, and other browsers were not tested.
4. **Version control:** the Git history begins with the completed first version, so the earlier steps do not appear as separate commits.
5. **Deployment:** the site was deployed with the Vercel CLI and checked again at its public URL.

## Project Structure

```text
daybook/
├── docs/screenshots/            Images used in this README
├── public/
│   └── favicon.svg              App icon
├── src/
│   ├── components/
│   │   ├── Layout.tsx           Page shell and scroll handling
│   │   ├── Sidebar.tsx          Navigation, journal tags and theme switch
│   │   └── Toast.tsx            Status messages with Undo
│   ├── journal/
│   │   ├── MoodFace.tsx         Mood icons
│   │   ├── store.ts             Entries, drafts and persistence
│   │   ├── types.ts             Entry types and helpers
│   │   └── useJournalLink.ts    Links that keep the current filters
│   ├── pages/
│   │   ├── EntryEditorPage.tsx  Create and edit entries
│   │   ├── EntryPage.tsx        Read an entry
│   │   ├── JournalLayout.tsx    Entry list beside the open page
│   │   ├── JournalPage.tsx      Mood check-in and last 7 days
│   │   └── TodoPage.tsx         Task list and filters
│   ├── sample/
│   │   ├── SampleControls.tsx   Load button and sample notice
│   │   └── sampleData.ts        Example entries and tasks
│   ├── shared/
│   │   ├── TagInput.tsx         Tag field used by both sections
│   │   ├── commitFocusedInput.ts  Saves a half-typed tag
│   │   ├── dates.ts             Local calendar dates
│   │   ├── notices.ts           Notice store
│   │   ├── storage.ts           Store factory and safe localStorage access
│   │   ├── theme.ts             Light and dark theme
│   │   └── useFilters.ts        Filters kept in the URL
│   ├── todo/
│   │   ├── TaskComposer.tsx     Add-task form
│   │   ├── TaskItem.tsx         Task row and editor
│   │   ├── store.ts             Tasks and persistence
│   │   └── types.ts             Task types, due dates and sorting
│   ├── App.tsx                  Route definitions
│   ├── index.css                Design tokens and all styles
│   └── main.tsx                 Entry point
├── index.html                   HTML shell; applies the saved theme early
├── package.json                 Scripts and dependencies
├── package-lock.json            Exact dependency versions
├── tsconfig.json                TypeScript settings
├── vercel.json                  Vercel build and routing settings
└── vite.config.ts               Vite settings
```

## Dependencies

Versions are the ranges in [`package.json`](package.json). Exact versions are locked in [`package-lock.json`](package-lock.json).

### Production

| Package | Version | Purpose |
|---|---|---|
| `react` | `^19.3.1` | Component model |
| `react-dom` | `^19.3.1` | Renders React in the browser |
| `react-router` | `^8.5.5` | Client-side routing |
| `lucide-react` | `^1.96.0` | Icons |
| `@fontsource-variable/figtree` | `^6.0.0` | Self-hosted Figtree font |

### Development

| Package | Version | Purpose |
|---|---|---|
| `vite` | `^8.4.6` | Development server and bundler |
| `@vitejs/plugin-react` | `^6.4.0` | React support for Vite |
| `typescript` | `^7.1.2` | Type checking |
| `@types/react` | `^19.3.4` | React type definitions |
| `@types/react-dom` | `^19.3.0` | React DOM type definitions |

## Prerequisites

- [Node.js](https://nodejs.org) 22.22.0 or later, as required by React Router 8. The project was developed with Node.js 26.
- npm, which is included with Node.js.
- [Git](https://git-scm.com).
- A current web browser.

No environment variables or API keys are needed.

## Installation and Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/streeter-phelps/daybook.git
   cd daybook
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open <http://localhost:5173>. If that port is in use, Vite prints the address it chose instead.

If Windows PowerShell blocks `npm` because of its script execution policy, use `npm.cmd` in its place.

## Available Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server with hot reloading |
| `npm run build` | Type-checks the code, then builds the site into `dist/` |
| `npm run preview` | Serves the built site at <http://localhost:4173>; run the build first |

There is no `npm test` script yet. Adding one is listed under [Future Enhancements](#future-enhancements).

## Deployment

The production site is hosted on [Vercel](https://vercel.com) as static files.

### Configuration

[`vercel.json`](vercel.json) contains the project settings:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "outputDirectory": "dist",
  "rewrites": [{ "source": "/((?!assets/).*)", "destination": "/index.html" }]
}
```

- **Build:** Vercel runs `npm run build` and publishes `dist/`.
- **Routing:** the rewrite serves `index.html` for app routes, so opening or refreshing `/todo` directly works. Files under `/assets/` are excluded, so a missing asset returns a 404 instead of an HTML page.

### Deploying with the Vercel CLI

This is how the site is currently deployed:

```bash
npm install --global vercel
vercel login
vercel link
vercel deploy --prod
```

### Automatic deployment through GitHub

> [!NOTE]
> This is not active yet. A push to GitHub does not currently update the live site.

To enable it:

1. Install the [Vercel GitHub App](https://github.com/apps/vercel) and give it access to the repository.
2. Connect the repository from the linked project folder:

   ```bash
   vercel git connect https://github.com/streeter-phelps/daybook.git
   ```

Vercel then deploys pushes to `main` to production and creates preview deployments for other branches.

## Data Storage and Privacy

Daybook has no server-side code, accounts or analytics. The app does not send journal entries or tasks anywhere. They are stored in the browser's `localStorage` under these keys:

| Key | Contents |
|---|---|
| `daybook.entries.v1` | Saved journal entries |
| `daybook.drafts.v1` | Unfinished entries and edits |
| `daybook.tasks.v1` | Tasks |
| `daybook.theme` | Chosen theme |

**Safeguards**

- Stored data is validated when it is read. If any of it cannot be read, the original is copied to a separate `.unreadable` key before it can be overwritten.
- If the browser refuses a write, the app says so and keeps the text on screen.

**Limitations**

- Data is **not encrypted**. Anyone with access to the browser profile can read it.
- Data does not sync between browsers or devices.
- Clearing the browser's site data permanently deletes everything. There is no export or backup feature yet.
- Browsers limit how much `localStorage` can hold.
- If the same entry or task is edited in two tabs at once, the last save wins.

As with any website, the hosting provider receives standard request information when the page loads.

## Technical Challenges and Solutions

| Challenge | Solution | Code |
|---|---|---|
| Two open tabs could overwrite each other's changes | Stores read the latest saved data before each write and listen for the `storage` event | [`storage.ts`](src/shared/storage.ts), [`todo/store.ts`](src/todo/store.ts) |
| Damaged or outdated saved data could crash the app or be overwritten | Parsers check every field, and unreadable data is copied to a backup key | [`storage.ts`](src/shared/storage.ts) |
| Autosaving on each keystroke should not rewrite the whole journal | Drafts are stored under their own key | [`journal/store.ts`](src/journal/store.ts) |
| On phones, adding a half-typed tag moved the Save button as it was tapped, so the tap missed | The button no longer takes focus from the field, and saving commits the pending tag first | [`TaskItem.tsx`](src/todo/TaskItem.tsx), [`commitFocusedInput.ts`](src/shared/commitFocusedInput.ts) |
| Dates stored as timestamps can shift to another day across time zones | Entry and due dates are stored as local `YYYY-MM-DD` values | [`dates.ts`](src/shared/dates.ts) |
| The editor's available width depends on its pane, not only the window | Container queries choose the one- or two-column layout | [`index.css`](src/index.css) |
| A saved dark theme could flash light while loading | A short inline script applies the theme before the first paint | [`index.html`](index.html) |
| The first Vercel deployment failed because it expected a different output folder | The framework and `dist` output folder are set explicitly | [`vercel.json`](vercel.json) |

## Future Enhancements

None of the following is implemented yet:

- [ ] Export and import, so data can be backed up or moved
- [ ] An automated test suite, run by GitHub Actions on each push
- [ ] Automatic deployment from GitHub
- [ ] Charts of mood, sleep and energy over time
- [ ] Repeating tasks and reminders
- [ ] Offline support as an installable web app
- [ ] Optional accounts with a database for syncing between devices

## Contributing

Bug reports and suggestions are welcome through [GitHub Issues](https://github.com/streeter-phelps/daybook/issues). Because the project has no license yet, please open an issue to discuss a code change before starting work on it.

1. Fork the repository and create a branch:

   ```bash
   git checkout -b fix/short-description
   ```

2. Make a focused change that follows the existing code style.
3. Run `npm run build`, and check the change in both themes and at phone and desktop widths.
4. Open a pull request that explains what changed and why. Include screenshots for visual changes.

Please don't include real journal entries or other personal data in issues or screenshots.

## License

This repository does not currently include a license. Without one, default copyright law applies: the source can be viewed on GitHub, but no general permission is given to reuse, modify or distribute it. Third-party packages keep their own licenses.

## Author

**Hirendra Bista (Hiren)**

- GitHub: [@streeter-phelps](https://github.com/streeter-phelps)
- LinkedIn: [hirenbista](https://www.linkedin.com/in/hirenbista)

## Acknowledgments

- **[Claude Code](https://claude.com/claude-code)**, Anthropic's AI coding tool, was used extensively in this project. It generated the application code, browser checks, deployment configuration and documentation from the author's requirements and feedback.
- Evernote's multi-pane layout inspired the interface. Daybook is not affiliated with Evernote.
- [Lucide](https://lucide.dev) provides the icons, and [Figtree](https://fonts.google.com/specimen/Figtree) is the typeface, packaged by [Fontsource](https://fontsource.org).
