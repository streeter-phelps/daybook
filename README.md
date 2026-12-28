# Daybook

A journal and todo list web app, built with React, TypeScript and Vite.

```
npm install
npm run dev      # start the dev server at http://localhost:5173
npm run build    # type-check and build to dist/
npm run preview  # serve the production build
```

- `src/App.tsx`: routes
- `src/components/`: sidebar, page shell and toast
- `src/pages/`: one file per screen
- `src/journal/`, `src/todo/`: each section's data types, storage and form pieces
- `src/shared/`: storage, dates, filters, notices and the tag input
- `src/index.css`: styles and colour tokens (light and dark)

Journal entries, drafts and tasks are stored in the browser's localStorage. They stay
in that browser and are lost if its site data is cleared.
