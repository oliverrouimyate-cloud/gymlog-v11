export interface WorkoutFolder {
  id: string
  name: string
  createdAt: string
}

export interface Exercise {
  id: string
  folderId: string
  name: string
  createdAt: string
}

export interface SetEntry {
  id: string
  weight: number
  reps: number
  completed: boolean
  createdAt: string
}

export interface WorkoutSession {
  id: string
  exerciseId: string
  sessionDate: string
  completedAt: string | null
  sets: SetEntry[]
  createdAt: string
}

export interface WorkoutState {
  folders: WorkoutFolder[]
  exercises: Exercise[]
  sessions: WorkoutSession[]
}

export function calculateE1RM(weight: number, reps: number): number {
  return reps === 1 ? weight : weight * (1 + reps / 30)
}
