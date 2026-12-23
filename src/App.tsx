import { useEffect, useState } from 'react'
import { Dumbbell, FolderPlus, Plus, Trash2 } from 'lucide-react'
import { ActiveWorkout } from './components/ActiveWorkout'
import { ProgressChart } from './components/ProgressChart'
import { useWorkoutStore } from './hooks/useWorkoutStore'

function App() {
  const store = useWorkoutStore()
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(store.state.folders[0]?.id ?? null)
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(
    store.state.exercises.find((exercise) => exercise.folderId === store.state.folders[0]?.id)?.id ?? null,
  )

  useEffect(() => {
    if (selectedFolderId && !store.state.folders.some((folder) => folder.id === selectedFolderId)) {
      setSelectedFolderId(store.state.folders[0]?.id ?? null)
    }
  }, [selectedFolderId, store.state.folders])

  useEffect(() => {
    if (selectedExerciseId && !store.state.exercises.some((exercise) => exercise.id === selectedExerciseId)) {
      setSelectedExerciseId(null)
    }
  }, [selectedExerciseId, store.state.exercises])

  const folderExercises = store.state.exercises.filter((exercise) => exercise.folderId === selectedFolderId)
  const selectedExercise = store.state.exercises.find((exercise) => exercise.id === selectedExerciseId)
  const exerciseSessions = selectedExercise
    ? store.state.sessions.filter((session) => session.exerciseId === selectedExercise.id)
    : []
  const strongest = selectedExercise ? store.getStrongestSet(selectedExercise.id) : null

  const addFolder = () => {
    const name = window.prompt('Name des neuen Ordners')
    if (name?.trim()) {
      store.createFolder(name)
    }
  }

  const addExercise = () => {
    if (!selectedFolderId) return
    const name = window.prompt('Name der neuen Übung')
    if (name?.trim()) store.createExercise(selectedFolderId, name)
  }

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 py-6 sm:px-6">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
            <Dumbbell size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">GymLog v1.1</p>
            <h1 className="text-xl font-black text-white">Training</h1>
          </div>
        </div>
      </header>

      <main className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <h2 className="text-sm font-bold text-slate-300">Ordner</h2>
              <button type="button" aria-label="Ordner hinzufügen" onClick={addFolder} className="rounded-lg p-1.5 text-amber-400 hover:bg-slate-800">
                <FolderPlus size={18} />
              </button>
            </div>
            <div className="space-y-1">
              {store.state.folders.map((folder) => (
                <div key={folder.id} className="flex">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFolderId(folder.id)
                      setSelectedExerciseId(store.state.exercises.find((exercise) => exercise.folderId === folder.id)?.id ?? null)
                    }}
                    className={`flex-1 rounded-xl px-3 py-2 text-left text-sm font-semibold ${selectedFolderId === folder.id ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800'}`}
                  >
                    {folder.name}
                  </button>
                  <button
                    type="button"
                    aria-label={`${folder.name} löschen`}
                    onClick={() => store.deleteFolder(folder.id)}
                    className="ml-1 rounded-lg px-2 text-slate-600 hover:text-red-400"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {selectedFolderId && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="mb-2 flex items-center justify-between px-1">
                <h2 className="text-sm font-bold text-slate-300">Übungen</h2>
                <button type="button" aria-label="Übung hinzufügen" onClick={addExercise} className="rounded-lg p-1.5 text-amber-400 hover:bg-slate-800">
                  <Plus size={18} />
                </button>
              </div>
              <div className="space-y-1">
                {folderExercises.map((exercise) => (
                  <div key={exercise.id} className="flex">
                    <button
                      type="button"
                      onClick={() => setSelectedExerciseId(exercise.id)}
                      className={`flex-1 rounded-xl px-3 py-2 text-left text-sm ${selectedExerciseId === exercise.id ? 'bg-slate-700 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
                    >
                      {exercise.name}
                    </button>
                    <button
                      type="button"
                      aria-label={`${exercise.name} löschen`}
                      onClick={() => store.deleteExercise(exercise.id)}
                      className="ml-1 rounded-lg px-2 text-slate-600 hover:text-red-400"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </aside>

        <div className="space-y-5">
          {selectedExercise ? (
            <>
              <section className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <p className="text-xs text-slate-500">Stärkster Satz · letzte Sitzung</p>
                  {strongest ? (
                    <p className="mt-2 text-2xl font-black text-amber-400">
                      {strongest.weight} kg <span className="text-sm text-slate-400">× {strongest.reps}</span>
                    </p>
                  ) : (
                    <p className="mt-2 text-sm text-slate-500">Noch kein abgeschlossener Satz</p>
                  )}
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <p className="text-xs text-slate-500">Geschätztes 1RM</p>
                  <p className="mt-2 text-2xl font-black text-white">
                    {strongest ? `${Math.round(strongest.e1rm * 10) / 10} kg` : '–'}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <p className="text-xs text-slate-500">Letzte Sitzung</p>
                  <p className="mt-2 text-sm font-bold text-slate-200">
                    {store.getLatestSession(selectedExercise.id)?.sessionDate
                      ? new Date(`${store.getLatestSession(selectedExercise.id)?.sessionDate}T12:00:00`).toLocaleDateString('de-DE')
                      : 'Noch keine Sitzung'}
                  </p>
                </div>
              </section>

              <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)]">
                <ActiveWorkout
                  exercise={selectedExercise}
                  sessions={exerciseSessions}
                  createSession={store.createSession}
                  updateSessionDate={store.updateSessionDate}
                  addSet={store.addSet}
                  updateSet={store.updateSet}
                  deleteSet={store.deleteSet}
                  toggleSessionComplete={store.toggleSessionComplete}
                  smartClone={store.smartClone}
                />
                <ProgressChart sessions={exerciseSessions} />
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-700 py-20 text-center text-slate-500">
              Wähle eine Übung aus
            </div>
          )}
        </div>
      </main>

      {store.undo && (
        <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 shadow-2xl">
          <span className="text-sm text-slate-200">{store.undo.message}</span>
          <button type="button" onClick={store.runUndo} className="text-sm font-black text-amber-400">
            Rückgängig
          </button>
        </div>
      )}
    </div>
  )
}

export default App
