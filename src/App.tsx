import { Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import { EditEntryPage, NewEntryPage } from './pages/EntryEditorPage'
import EntryPage from './pages/EntryPage'
import JournalLayout from './pages/JournalLayout'
import JournalPage from './pages/JournalPage'
import TodoPage from './pages/TodoPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/journal" element={<JournalLayout />}>
          <Route index element={<JournalPage />} />
          <Route path="new" element={<NewEntryPage />} />
          <Route path=":id" element={<EntryPage />} />
          <Route path=":id/edit" element={<EditEntryPage />} />
        </Route>
        <Route path="/todo" element={<TodoPage />} />
        <Route path="*" element={<Navigate to="/journal" replace />} />
      </Route>
    </Routes>
  )
}
