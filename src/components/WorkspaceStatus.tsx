import { useWorkspace } from '@/store/workspace'
import { Notice, Spinner } from './ui/controls'

/** Errors and engine start-up, shown at the top of each workspace page. */
export function WorkspaceStatus() {
  const { error, dismissError, engine, image } = useWorkspace()
  return (
    <div className="space-y-3 empty:hidden [&:not(:empty)]:mb-4">
      {error && <Notice kind="error" onDismiss={dismissError}>{error}</Notice>}
      {engine === 'loading' && image && <Notice><Spinner label="Starting OpenCV. This takes a moment on the first visit." /></Notice>}
    </div>
  )
}
