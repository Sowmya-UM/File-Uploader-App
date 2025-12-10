import { useCallback, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { simulateChunkedUpload, type ChunkProgress } from '../lib/simulateUpload'

export type UploadStatus = 'uploading' | 'success' | 'error' | 'canceled'

export type UploadEntry = {
  id: string
  name: string
  size: number
  type: string
  status: UploadStatus
  progress: number
  error?: string
  chunks: ChunkProgress
  startedAt: number
  completedAt?: number
}

export function useUploadManager() {
  const [items, setItems] = useState<UploadEntry[]>([])
  const controllers = useRef(new Map<string, AbortController>())
  const fileCache = useRef(new Map<string, File>())

  const patchItem = useCallback(
    (id: string, recipe: (current: UploadEntry) => Partial<UploadEntry>) => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item
          const nextChanges = recipe(item)
          return { ...item, ...nextChanges }
        }),
      )
    },
    [],
  )

  const startUpload = useCallback(
    (file: File, existingId?: string) => {
      const uploadId = existingId ?? crypto.randomUUID()
      const controller = new AbortController()
      controllers.current.set(uploadId, controller)
      fileCache.current.set(uploadId, file)

      const initialChunks: ChunkProgress = {
        uploaded: 0,
        total: Math.max(6, Math.ceil(file.size / (4 * 1024 * 1024))),
      }

      const draft: UploadEntry = {
        id: uploadId,
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        status: 'uploading',
        progress: 0,
        error: undefined,
        chunks: initialChunks,
        startedAt: Date.now(),
        completedAt: undefined,
      }

      setItems((prev) => {
        if (existingId) {
          return prev.map((item) => (item.id === uploadId ? draft : item))
        }
        return [draft, ...prev]
      })

      simulateChunkedUpload({
        file,
        signal: controller.signal,
        onProgress: (value) => {
          patchItem(uploadId, () => ({ progress: value }))
        },
        onChunk: (chunk) => {
          patchItem(uploadId, () => ({ chunks: chunk }))
        },
      })
        .then(() => {
          controllers.current.delete(uploadId)
          patchItem(uploadId, () => ({
            status: 'success',
            progress: 100,
            error: undefined,
            completedAt: Date.now(),
          }))
          toast.success(`File ${file.name} uploaded successfully!`)
        })
        .catch((error: Error) => {
          controllers.current.delete(uploadId)
          if (error.name === 'AbortError') {
            patchItem(uploadId, () => ({
              status: 'canceled',
              error: 'Upload canceled by user',
              completedAt: Date.now(),
            }))
            toast(`Upload for ${file.name} canceled`, {
              icon: '⏹️',
            })
            return
          }

          patchItem(uploadId, () => ({
            status: 'error',
            error: error.message || 'Unknown error',
            completedAt: Date.now(),
          }))
          toast.error(`Failed to upload ${file.name} — ${error.message}`)
        })
    },
    [patchItem],
  )

  const addFiles = useCallback(
    (files: File[]) => {
      files.forEach((file) => startUpload(file))
    },
    [startUpload],
  )

  const cancelUpload = useCallback((id: string) => {
    controllers.current.get(id)?.abort()
  }, [])

  const retryUpload = useCallback(
    (id: string) => {
      const cachedFile = fileCache.current.get(id)
      if (!cachedFile) return
      startUpload(cachedFile, id)
    },
    [startUpload],
  )

  const removeUpload = useCallback((id: string) => {
    controllers.current.get(id)?.abort()
    controllers.current.delete(id)
    fileCache.current.delete(id)
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const clearFinished = useCallback(() => {
    setItems((prev) => {
      const active = prev.filter((item) => item.status === 'uploading')
      const activeIds = new Set(active.map((item) => item.id))
      Array.from(fileCache.current.keys()).forEach((key) => {
        if (!activeIds.has(key)) {
          fileCache.current.delete(key)
        }
      })
      Array.from(controllers.current.keys()).forEach((key) => {
        if (!activeIds.has(key)) {
          controllers.current.delete(key)
        }
      })
      return active
    })
  }, [])

  const stats = useMemo(() => {
    const total = items.length
    const completed = items.filter((item) => item.status === 'success').length
    const failed = items.filter((item) => item.status === 'error').length
    const active = items.filter((item) => item.status === 'uploading').length
    return { total, completed, failed, active }
  }, [items])

  return {
    items,
    stats,
    addFiles,
    cancelUpload,
    retryUpload,
    removeUpload,
    clearFinished,
  }
}

export type UploadManager = ReturnType<typeof useUploadManager>
