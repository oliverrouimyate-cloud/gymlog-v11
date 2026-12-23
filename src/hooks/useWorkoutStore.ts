import { useCallback, useEffect, useRef, useState } from 'react'
import {
  calculateE1RM,
  type Exercise,
  type SetEntry,
  type WorkoutFolder,
  type WorkoutSession,
  type WorkoutState,
} from '../types/workout'

export const STORAGE_KEY = 'gymlog_v11_state'

const now = () => new Date().toISOString()
const today = () => new Date().toISOString().slice(0, 10)
const id = () => crypto.randomUUID()

function createSeedState(): WorkoutState {
  const createdAt = now()
  return {
    folders: [
      { id: 'push', name: 'Push', createdAt },
      { id: 'pull', name: 'Pull', createdAt },
      { id: 'legs', name: 'Beine', createdAt },
    ],
    exercises: [
      { id: 'bench-press', folderId: 'push', name: 'Bankdrücken', createdAt },
      { id: 'shoulder-press', folderId: 'push', name: 'Schulterdrücken', createdAt },
      { id: 'triceps-extension', folderId: 'push', name: 'Trizepsdrücken', createdAt },
      { id: 'pull-up', folderId: 'pull', name: 'Klimmzüge', createdAt },
      { id: 'row', folderId: 'pull', name: 'Langhantelrudern', createdAt },
      { id: 'squat', folderId: 'legs', name: 'Kniebeuge', createdAt },
      { id: 'leg-curl', folderId: 'legs', name: 'Beinbeuger', createdAt },
    ],
    sessions: [],
  }
}

export interface UndoPayload {
  message: string
  restore: () => void
}

export function useWorkoutStore() {
  const [state, setState] = useState<WorkoutState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as WorkoutState
        if (Array.isArray(parsed.folders) && Array.isArray(parsed.exercises) && Array.isArray(parsed.sessions)) return parsed
      }
    } catch {
      // Invalid or unavailable storage: use a clean seed.
    }
    return createSeedState()
  })
  const [undo, setUndo] = useState<UndoPayload | null>(null)
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Keep in-memory state working if storage is unavailable.
    }
  }, [state])

  const offerUndo = useCallback((payload: UndoPayload) => {
    if (timerRef.current) window.clearTimeout(timerRef.current)
    setUndo(payload)
    timerRef.current = window.setTimeout(() => setUndo(null), 5000)
  }, [])

  const dismissUndo = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current)
    setUndo(null)
  }, [])

  const runUndo = useCallback(() => {
    if (!undo) return
    undo.restore()
    dismissUndo()
  }, [dismissUndo, undo])

  const createFolder = useCallback((name: string) => {
    const folder: WorkoutFolder = { id: id(), name: name.trim(), createdAt: now() }
    if (!folder.name) return
    setState((current) => ({ ...current, folders: [...current.folders, folder] }))
  }, [])

  const updateFolder = useCallback((folderId: string, name: string) => {
    setState((current) => ({
      ...current,
      folders: current.folders.map((folder) => folder.id === folderId ? { ...folder, name: name.trim() } : folder),
    }))
  }, [])

  const deleteFolder = useCallback((folderId: string) => {
    setState((current) => {
      const folder = current.folders.find((item) => item.id === folderId)
      const exercises = current.exercises.filter((item) => item.folderId === folderId)
      const exerciseIds = new Set(exercises.map((item) => item.id))
      if (!folder) return current
      offerUndo({
        message: `Ordner "${folder.name}" gelöscht`,
        restore: () => setState((latest) => ({
          ...latest,
          folders: [...latest.folders, folder],
          exercises: [...latest.exercises, ...exercises],
        })),
      })
      return {
        ...current,
        folders: current.folders.filter((item) => item.id !== folderId),
        exercises: current.exercises.filter((item) => !exerciseIds.has(item.id)),
        sessions: current.sessions.filter((session) => !exerciseIds.has(session.exerciseId)),
      }
    })
  }, [offerUndo])

  const createExercise = useCallback((folderId: string, name: string) => {
    const exercise: Exercise = { id: id(), folderId, name: name.trim(), createdAt: now() }
    if (!exercise.name) return
    setState((current) => ({ ...current, exercises: [...current.exercises, exercise] }))
  }, [])

  const updateExercise = useCallback((exerciseId: string, name: string) => {
    setState((current) => ({
      ...current,
      exercises: current.exercises.map((exercise) => exercise.id === exerciseId ? { ...exercise, name: name.trim() } : exercise),
    }))
  }, [])

  const deleteExercise = useCallback((exerciseId: string) => {
    setState((current) => {
      const exercise = current.exercises.find((item) => item.id === exerciseId)
      const sessions = current.sessions.filter((item) => item.exerciseId === exerciseId)
      if (!exercise) return current
      offerUndo({
        message: `Übung "${exercise.name}" gelöscht`,
        restore: () => setState((latest) => ({
          ...latest,
          exercises: [...latest.exercises, exercise],
          sessions: [...latest.sessions, ...sessions],
        })),
      })
      return {
        ...current,
        exercises: current.exercises.filter((item) => item.id !== exerciseId),
        sessions: current.sessions.filter((session) => session.exerciseId !== exerciseId),
      }
    })
  }, [offerUndo])

  const createSession = useCallback((exerciseId: string, sessionDate = today()) => {
    let existingId: string | null = null
    setState((current) => {
      const existing = current.sessions.find((session) => session.exerciseId === exerciseId && session.sessionDate === sessionDate)
      if (existing) {
        existingId = existing.id
        return current
      }
      const session: WorkoutSession = {
        id: id(),
        exerciseId,
        sessionDate,
        completedAt: null,
        sets: [],
        createdAt: now(),
      }
      existingId = session.id
      return { ...current, sessions: [...current.sessions, session] }
    })
    return existingId
  }, [])

  const updateSessionDate = useCallback((sessionId: string, sessionDate: string) => {
    setState((current) => ({
      ...current,
      sessions: current.sessions.map((session) => session.id === sessionId ? { ...session, sessionDate } : session),
    }))
  }, [])

  const toggleSessionComplete = useCallback((sessionId: string) => {
    setState((current) => ({
      ...current,
      sessions: current.sessions.map((session) =>
        session.id === sessionId ? { ...session, completedAt: session.completedAt ? null : now() } : session),
    }))
  }, [])

  const addSet = useCallback((sessionId: string, weight = 0, reps = 0) => {
    setState((current) => ({
      ...current,
      sessions: current.sessions.map((session) => session.id === sessionId
        ? { ...session, sets: [...session.sets, { id: id(), weight, reps, completed: false, createdAt: now() }] }
        : session),
    }))
  }, [])

  const updateSet = useCallback((sessionId: string, setId: string, patch: Partial<Pick<SetEntry, 'weight' | 'reps' | 'completed'>>) => {
    setState((current) => ({
      ...current,
      sessions: current.sessions.map((session) => session.id === sessionId
        ? { ...session, sets: session.sets.map((setEntry) => setEntry.id === setId ? { ...setEntry, ...patch } : setEntry) }
        : session),
    }))
  }, [])

  const deleteSet = useCallback((sessionId: string, setId: string) => {
    setState((current) => {
      const session = current.sessions.find((item) => item.id === sessionId)
      const setEntry = session?.sets.find((item) => item.id === setId)
      if (!session || !setEntry) return current
      offerUndo({
        message: 'Satz gelöscht',
        restore: () => setState((latest) => ({
          ...latest,
          sessions: latest.sessions.map((item) => item.id === sessionId
            ? { ...item, sets: [...item.sets, setEntry] }
            : item),
        })),
      })
      return {
        ...current,
        sessions: current.sessions.map((item) => item.id === sessionId
          ? { ...item, sets: item.sets.filter((entry) => entry.id !== setId) }
          : item),
      }
    })
  }, [offerUndo])

  const getLatestSession = useCallback((exerciseId: string, excludeSessionId?: string) => {
    return state.sessions
      .filter((session) => session.exerciseId === exerciseId && session.id !== excludeSessionId)
      .sort((a, b) => b.sessionDate.localeCompare(a.sessionDate))[0]
  }, [state.sessions])

  const smartClone = useCallback((exerciseId: string, targetSessionId: string) => {
    const latest = getLatestSession(exerciseId, targetSessionId)
    if (!latest) return false
    const cloned = latest.sets.map((setEntry) => ({
      id: id(),
      weight: setEntry.weight,
      reps: setEntry.reps,
      completed: false,
      createdAt: now(),
    }))
    setState((current) => ({
      ...current,
      sessions: current.sessions.map((session) => session.id === targetSessionId ? { ...session, sets: cloned } : session),
    }))
    return true
  }, [getLatestSession])

  const getStrongestSet = useCallback((exerciseId: string) => {
    const latest = getLatestSession(exerciseId)
    if (!latest) return null
    return latest.sets
      .filter((setEntry) => setEntry.completed)
      .map((setEntry) => ({ ...setEntry, e1rm: calculateE1RM(setEntry.weight, setEntry.reps) }))
      .sort((a, b) => b.e1rm - a.e1rm)[0] ?? null
  }, [getLatestSession])

  return {
    state, undo, runUndo, dismissUndo,
    createFolder, updateFolder, deleteFolder,
    createExercise, updateExercise, deleteExercise,
    createSession, updateSessionDate, toggleSessionComplete,
    addSet, updateSet, deleteSet, getLatestSession, smartClone, getStrongestSet,
  }
}
