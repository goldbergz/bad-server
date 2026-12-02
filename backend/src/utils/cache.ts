// TTL-кэш в памяти для частых GET-запросов (список товаров).

interface CacheEntry {
    value: unknown
    expiresAt: number
}

class TtlCache {
    private store: Map<string, CacheEntry> = new Map()

    private maxEntries = 100

    private ttlMs: number

    constructor(ttlMs: number) {
        this.ttlMs = ttlMs
    }

    get(key: string): unknown | undefined {
        const entry = this.store.get(key)
        if (!entry) {
            return undefined
        }
        if (Date.now() > entry.expiresAt) {
            this.store.delete(key)
            return undefined
        }
        return entry.value
    }

    set(key: string, value: unknown): void {
        if (this.store.size >= this.maxEntries) {
            // Простая защита от раздувания: сбрасываем протухшие записи
            const now = Date.now()
            this.store.forEach((entry, k) => {
                if (now > entry.expiresAt) {
                    this.store.delete(k)
                }
            })
            if (this.store.size >= this.maxEntries) {
                this.store.clear()
            }
        }
        this.store.set(key, { value, expiresAt: Date.now() + this.ttlMs })
    }

    invalidate(): void {
        this.store.clear()
    }
}

export default TtlCache
