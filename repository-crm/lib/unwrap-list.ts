export function unwrapList<T = unknown>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) {
    return data as T[]
  }

  if (data && typeof data === 'object') {
    const nested = (data as Record<string, unknown>)[key]
    if (Array.isArray(nested)) {
      return nested as T[]
    }
  }

  return []
}
