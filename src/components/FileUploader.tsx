import { ChangeEvent, DragEvent, useCallback, useMemo, useRef, useState } from 'react'
import { useUploadManager, type UploadEntry } from '../hooks/useUploadManager'

const formatBytes = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const dm = 1
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

const statusLabel: Record<UploadEntry['status'], string> = {
  uploading: 'Uploading...',
  success: 'Uploaded',
  error: 'Failed',
  canceled: 'Canceled',
}

export function FileUploader() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const { items, stats, addFiles, cancelUpload, retryUpload, removeUpload, clearFinished } =
    useUploadManager()

  const hasFinishedItems = useMemo(
    () => items.some((item) => item.status !== 'uploading'),
    [items],
  )

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList || !fileList.length) {
        return
      }
      const nextFiles = Array.from(fileList)
      addFiles(nextFiles)
      if (inputRef.current) {
        inputRef.current.value = ''
      }
    },
    [addFiles],
  )

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFiles(event.target.files)
  }

  const handleBrowse = () => {
    inputRef.current?.click()
  }

  const preventDefaults = (event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    event.stopPropagation()
  }

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    preventDefaults(event)
    setIsDragging(false)
    if (event.dataTransfer?.files?.length) {
      addFiles(Array.from(event.dataTransfer.files))
    }
  }

  const cancelAll = () => {
    items
      .filter((item) => item.status === 'uploading')
      .forEach((item) => cancelUpload(item.id))
  }

  return (
    <div className="flex flex-col gap-6">
      <section
        className={[
          'rounded-3xl border border-white/10 bg-surface px-6 py-8 shadow-glass backdrop-blur-xl transition-all duration-200',
          isDragging ? 'border-accent/60 -translate-y-1' : '',
        ]
          .join(' ')
          .trim()}
      >
        <label
          htmlFor="file-input"
          className="flex cursor-pointer flex-col gap-6"
          onDragEnter={(event) => {
            preventDefaults(event)
            setIsDragging(true)
          }}
          onDragOver={(event) => {
            preventDefaults(event)
            if (!isDragging) setIsDragging(true)
          }}
          onDragLeave={(event) => {
            preventDefaults(event)
            setIsDragging(false)
          }}
          onDrop={handleDrop}
        >
          <input
            id="file-input"
            type="file"
            multiple
            ref={inputRef}
            onChange={handleInputChange}
            hidden
          />

          <div className="flex flex-wrap items-center gap-4">
            <div className="grid h-20 w-20 place-items-center rounded-2xl bg-drop-gradient text-sm font-semibold tracking-[0.2em] text-midnight">
              DROP
            </div>
            <div className="max-w-xl">
              <p className="text-xl font-semibold text-white">Drag & drop files</p>
              <p className="text-sm text-mist">
                Supports unlimited selections, chunked simulation, and instant per-file tracking.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              className="rounded-full bg-gradient-to-r from-accent to-glow px-6 py-2 text-sm font-semibold text-midnight"
              onClick={handleBrowse}
            >
              Browse files
            </button>
            <p className="text-sm text-mist">or drop anywhere inside this panel</p>
          </div>
        </label>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Queued', value: stats.total },
          { label: 'Uploading', value: stats.active },
          { label: 'Succeeded', value: stats.completed, className: 'text-accent' },
          { label: 'Failed', value: stats.failed, className: 'text-ember' },
        ].map((stat) => (
          <article
            key={stat.label}
            className="rounded-2xl border border-white/5 bg-black/20 px-4 py-3 backdrop-blur"
          >
            <p className="text-xs uppercase tracking-widest text-mist">{stat.label}</p>
            <p className={`text-3xl font-semibold text-slate-50 ${stat.className ?? ''}`}>
              {stat.value}
            </p>
          </article>
        ))}
      </div>

      <section className="rounded-3xl border border-white/10 bg-surface px-5 py-6 shadow-glass backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-white">Upload queue</h2>
            <p className="text-sm text-mist">
              {items.length ? 'Every file uploads independently with live progress.' : 'No files yet.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={cancelAll}
              disabled={!stats.active}
              className="rounded-full border border-white/25 px-4 py-1 text-sm text-slate-100 transition hover:border-white/50 disabled:cursor-not-allowed disabled:border-white/10 disabled:text-mist"
            >
              Cancel active
            </button>
            <button
              type="button"
              onClick={clearFinished}
              disabled={!hasFinishedItems}
              className="rounded-full border border-white/25 px-4 py-1 text-sm text-slate-100 transition hover:border-white/50 disabled:cursor-not-allowed disabled:border-white/10 disabled:text-mist"
            >
              Clear finished
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-white/15 px-6 py-10 text-center">
            <p className="text-lg font-semibold text-white">Your queue is empty</p>
            <p className="text-sm text-mist">Drop a few chunky assets to see the uploader in action.</p>
          </div>
        ) : (
          <ul className="mt-6 flex flex-col gap-4">
            {items.map((item) => (
              <UploadRow
                key={item.id}
                item={item}
                onCancel={cancelUpload}
                onRetry={retryUpload}
                onRemove={removeUpload}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

type RowProps = {
  item: UploadEntry
  onCancel: (id: string) => void
  onRetry: (id: string) => void
  onRemove: (id: string) => void
}

function UploadRow({ item, onCancel, onRetry, onRemove }: RowProps) {
  const extension = item.name.includes('.')
    ? (item.name.split('.').pop() || 'file').toUpperCase()
    : 'FILE'

  const chunksLabel = `${item.chunks.uploaded}/${item.chunks.total} chunks`

  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/30 p-4 text-sm text-slate-200 shadow-inner shadow-white/5 sm:flex-row">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-glow/20 font-semibold text-glow sm:h-20 sm:w-20">
        {extension}
      </div>
      <div className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-base font-semibold text-white">{item.name}</p>
            <p className="text-xs text-mist">{formatBytes(item.size)}</p>
          </div>
          <span
            className={[
              'rounded-full border px-3 py-1 text-xs font-medium',
              item.status === 'uploading' && 'border-yellow-300/40 text-yellow-200',
              item.status === 'success' && 'border-accent/40 text-accent',
              item.status === 'error' && 'border-ember/40 text-ember',
              item.status === 'canceled' && 'border-white/20 text-mist',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {statusLabel[item.status]}
          </span>
        </div>

        <div className="h-2 w-full rounded-full bg-white/10" aria-label={`Progress for ${item.name}`}>
          <div
            className="h-full rounded-full bg-progress-gradient transition-[width] duration-300"
            style={{ width: `${item.progress}%` }}
          />
        </div>

        <div className="flex justify-between text-xs text-mist">
          <span>{item.progress}%</span>
          <span>{chunksLabel}</span>
        </div>

        {item.error && <p className="text-xs text-ember">{item.error}</p>}

        <div className="flex flex-wrap gap-2">
          {item.status === 'uploading' && (
            <button
              type="button"
              onClick={() => onCancel(item.id)}
              className="rounded-full border border-white/25 px-3 py-1 text-xs text-slate-100 hover:border-white/50"
            >
              Cancel upload
            </button>
          )}

          {(item.status === 'error' || item.status === 'canceled') && (
            <button
              type="button"
              onClick={() => onRetry(item.id)}
              className="rounded-full border border-white/25 px-3 py-1 text-xs text-slate-100 hover:border-white/50"
            >
              Retry
            </button>
          )}

          {item.status !== 'uploading' && (
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              className="rounded-full border border-white/25 px-3 py-1 text-xs text-slate-100 hover:border-white/50"
            >
              Remove
            </button>
          )}
        </div>
      </div>
    </li>
  )
}
