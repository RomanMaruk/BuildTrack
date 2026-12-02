import { beforeEach } from 'vitest';

class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>();

  get length(): number {
    return this.values.size;
  }

  clear(): void {
    this.values.clear();
  }

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  key(index: number): string | null {
    return [...this.values.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }

  setItem(key: string, value: string): void {
    this.values.set(key, String(value));
  }
}

class ResizeObserverMock implements ResizeObserver {
  private readonly targets = new Set<Element>();

  constructor(callback: ResizeObserverCallback) {
    if (typeof callback !== 'function') {
      throw new TypeError('ResizeObserver callback must be a function');
    }
  }

  observe(target: Element): void {
    this.targets.add(target);
  }

  unobserve(target: Element): void {
    this.targets.delete(target);
  }

  disconnect(): void {
    this.targets.clear();
  }
}

Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: new MemoryStorage() });
Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: new MemoryStorage() });
Object.defineProperty(globalThis, 'ResizeObserver', { configurable: true, value: ResizeObserverMock });

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
