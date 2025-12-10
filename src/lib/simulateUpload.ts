export type ChunkProgress = {
  uploaded: number
  total: number
}

export type SimulateUploadOptions = {
  file: File
  signal: AbortSignal
  onProgress?: (value: number) => void
  onChunk?: (payload: ChunkProgress) => void
}

const NETWORK_ERRORS = [
  'Network interrupted',
  'Gateway timeout',
  'Upstream throttled the request',
  'Connection reset by peer',
  'Cloud worker overloaded',
]

const getRandomError = () =>
  NETWORK_ERRORS[Math.floor(Math.random() * NETWORK_ERRORS.length)]

const createAbortError = () => {
  const error = new Error('Upload canceled by user')
  error.name = 'AbortError'
  return error
}

export function simulateChunkedUpload({
  file,
  signal,
  onProgress,
  onChunk,
}: SimulateUploadOptions) {
  return new Promise<void>((resolve, reject) => {
    const totalChunks = Math.max(6, Math.ceil(file.size / (4 * 1024 * 1024)))
    let uploaded = 0
    let timeout: ReturnType<typeof setTimeout> | undefined
    let settled = false

    const cleanup = () => {
      if (timeout) {
        clearTimeout(timeout)
      }
      signal.removeEventListener('abort', handleAbort)
      settled = true
    }

    const handleAbort = () => {
      if (settled) return
      cleanup()
      reject(createAbortError())
    }

    const pump = () => {
      const chunkDelay = 220 + Math.random() * 520
      timeout = setTimeout(() => {
        if (settled) return
        if (signal.aborted) {
          handleAbort()
          return
        }

        const failureProbability = Math.min(
          0.18,
          0.06 + file.size / (220 * 1024 * 1024),
        )
        const shouldFail = Math.random() < failureProbability * 0.5 && uploaded > 1

        if (shouldFail) {
          cleanup()
          reject(new Error(getRandomError()))
          return
        }

        uploaded += 1
        const chunkInfo: ChunkProgress = { uploaded, total: totalChunks }
        onChunk?.(chunkInfo)
        onProgress?.(Math.min(100, Math.round((uploaded / totalChunks) * 100)))

        if (uploaded >= totalChunks) {
          cleanup()
          resolve()
          return
        }

        pump()
      }, chunkDelay)
    }

    signal.addEventListener('abort', handleAbort, { once: true })
    pump()
  })
}
