export type ThemePreset =
  | 'default'
  | 'anime-scenery'
  | 'clover-sky'
  | 'custom'

export interface PresetThemeOption {
  id: ThemePreset
  label: string
  subtitle: string
  mediaType: 'none' | 'video' | 'custom'
  src?: string
}

export const THEME_PRESETS: PresetThemeOption[] = [
  {
    id: 'default',
    label: 'Default Dark',
    subtitle: 'Clean #131314 dark',
    mediaType: 'none',
  },
  {
    id: 'anime-scenery',
    label: 'Anime Scenery',
    subtitle: 'Looping video',
    mediaType: 'video',
    src: '/themes/anime-scenery.mp4',
  },
  {
    id: 'clover-sky',
    label: 'Clover Sky',
    subtitle: 'Looping video',
    mediaType: 'video',
    src: '/themes/clover-sky.mp4',
  },
  {
    id: 'custom',
    label: 'Custom Media',
    subtitle: 'Photo / GIF / Video',
    mediaType: 'custom',
  },
]

export const DEFAULT_SCRIM_OPACITY = 55
export const MIN_SCRIM_OPACITY = 20
export const MAX_SCRIM_OPACITY = 80

export interface StoredCustomMedia {
  blob: Blob
  name: string
  mimeType: string
  size: number
  updatedAt: number
}

const DB_NAME = 'mycal_theme_db'
const DB_VERSION = 1
const STORE_NAME = 'media'
const CUSTOM_KEY = 'custom_background'

function openThemeDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser.'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open theme storage.'))
  })
}

export async function saveCustomBackground(
  file: File,
): Promise<StoredCustomMedia> {
  const db = await openThemeDb()
  const record: StoredCustomMedia = {
    blob: file,
    name: file.name || 'custom-background',
    mimeType: file.type || inferMimeFromName(file.name),
    size: file.size,
    updatedAt: Date.now(),
  }

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(record, CUSTOM_KEY)
    tx.oncomplete = () => resolve()
    tx.onerror = () =>
      reject(tx.error ?? new Error('Failed to save custom background.'))
  })
  db.close()
  return record
}

export async function loadCustomBackground(): Promise<StoredCustomMedia | null> {
  try {
    const db = await openThemeDb()
    const record = await new Promise<StoredCustomMedia | undefined>(
      (resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly')
        const req = tx.objectStore(STORE_NAME).get(CUSTOM_KEY)
        req.onsuccess = () =>
          resolve(req.result as StoredCustomMedia | undefined)
        req.onerror = () =>
          reject(req.error ?? new Error('Failed to load custom background.'))
      },
    )
    db.close()
    if (!record || !(record.blob instanceof Blob)) return null
    return record
  } catch {
    return null
  }
}

export async function deleteCustomBackground(): Promise<void> {
  try {
    const db = await openThemeDb()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).delete(CUSTOM_KEY)
      tx.oncomplete = () => resolve()
      tx.onerror = () =>
        reject(tx.error ?? new Error('Failed to delete custom background.'))
    })
    db.close()
  } catch {
    // ignore cleanup failures
  }
}

export function inferMimeFromName(name: string): string {
  const lower = name.toLowerCase()
  if (lower.endsWith('.mp4')) return 'video/mp4'
  if (lower.endsWith('.webm')) return 'video/webm'
  if (lower.endsWith('.gif')) return 'image/gif'
  if (lower.endsWith('.webp')) return 'image/webp'
  if (lower.endsWith('.png')) return 'image/png'
  return 'image/jpeg'
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB'
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function clampScrimOpacity(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_SCRIM_OPACITY
  return Math.min(MAX_SCRIM_OPACITY, Math.max(MIN_SCRIM_OPACITY, Math.round(value)))
}
