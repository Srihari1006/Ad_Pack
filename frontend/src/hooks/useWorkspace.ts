import { useContext } from 'react'
import { WorkspaceContext } from '@/hooks/workspaceContext'
import type { WorkspaceContextValue } from '@/hooks/workspaceContext'

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) {
    throw new Error('useWorkspace must be used inside a WorkspaceProvider')
  }
  return ctx
}
