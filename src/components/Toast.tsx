import { useEffect } from 'react'
import { notify, useNotice } from '../shared/notices'

export default function Toast() {
  const notice = useNotice()

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => notify(null), notice.undo ? 10000 : 3500)
    return () => clearTimeout(timer)
  }, [notice])

  return (
    <div className="toast-region" role="status">
      {notice && (
        <div className="toast">
          <span>{notice.message}</span>
          {notice.undo && (
            <button type="button" onClick={notice.undo}>
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  )
}
