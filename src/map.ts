import type { CollectionEvent, Observable } from "./types.js";
import { Signal } from "./signal.js";
import { isFn, isUndef } from "@fimbul-works/hvat";

/**
 * A Map implementation that notifies observers when its contents change.
 * Emits CollectionEvents for add, update, delete, and clear operations.
 *
 * @template K The type of keys in the map
 * @template V The type of values in the map
 */
export class ObservableMap<K, V> implements Observable<CollectionEvent<K, V, ObservableMap<K, V>>> {
  /** Internal signal used to emit collection events */
  protected signal = new Signal<CollectionEvent<K, V, this>>();

  /** Internal map instance that stores the actual data */
  protected data = new Map<K, V>();

  /**
   * Creates a new ObservableMap instance.
   * @param entries - Optional initial entries for the map
   */
  constructor(entries: Iterable<readonly [K, V]> = []) {
    for (const [key, value] of entries) {
      this.data.set(key, value);
    }
  }

  /**
   * Returns the number of entries in the map.
   */
  get size(): number {
    return this.data.size;
  }

  /**
   * Sets a value for the specified key in the map.
   * Emits an 'add' event for new entries or an 'update' event for existing ones.
   * 
   * @param key - The key to set.
   * @param value - The value to associate with the key, or a function that takes the current value and returns the new value.
   * @returns The map instance for method chaining
   */
  set(key: K, value: V | ((current: V) => V)): this {
    const exists = this.data.has(key);
    const oldValue = this.data.get(key);

    if (isFn(value)) {
      value = value(oldValue as V);
    }
    
    if (!isUndef(oldValue) && Object.is(oldValue, value)) {
      return this;
    }

    this.data.set(key, value);

    this.signal.emit({
      type: exists ? "update" : "add",
      key,
      value,
      oldValue,
      collection: this,
    });

    return this;
  }

  /**
   * Retrieves the value associated with a key.
   * 
   * @param key - The key to look up
   * @returns {V | undefined} The value associated with the key, or undefined if the key doesn't exist
   */
  get(key: K): V | undefined {
    return this.data.get(key);
  }

  /**
   * Checks if a key exists in the map.
   * 
   * @param key - The key to check
   * @returns {boolean} True if the key exists, false otherwise
   */
  has(key: K): boolean {
    return this.data.has(key);
  }

  /**
   * Removes a key and its associated value from the map.
   * 
   * Emits a 'delete' event if the key existed.
   * 
   * @param key - The key to remove
   * @returns {boolean} True if the key was removed, false if it didn't exist
   */
  delete(key: K): boolean {
    const value = this.data.get(key);
    const result = this.data.delete(key);

    if (result) {
      this.signal.emit({
        type: "delete",
        key,
        oldValue: value,
        collection: this,
      });
    }

    return result;
  }

  /**
   * Removes all entries from the map.
   * 
   * Emits a 'clear' event.
   */
  clear(): void {
    if (!this.data.size) return;
    this.data.clear();
    this.signal.emit({
      type: "clear",
      key: undefined as K,
      collection: this,
    });
  }

  /**
   * Returns an iterator over the map's values.
   * @returns {IterableIterator<V>} An iterator over the map's values
   */
  values(): IterableIterator<V> {
    return this.data.values();
  }

  /**
   * Returns an iterator over the map's keys.
   * @returns {IterableIterator<K>} An iterator over the map's keys
   */
  keys(): IterableIterator<K> {
    return this.data.keys();
  }

  /**
   * Returns an iterator over the map's entries.
   * @returns {IterableIterator<[K, V]>} An iterator over the map's key-value pairs
   */
  entries(): IterableIterator<[K, V]> {
    return this.data.entries();
  }

  /**
   * Registers a function to be called when the map changes.
   * @param fn - Function to be called with collection events
   * @returns {() => void} A cleanup function that removes the listener
   */
  onChange(fn: (event: CollectionEvent<K, V, this>) => void): () => void {
    return this.signal.connect(fn);
  }

  /**
   * Executes a provided function once per each key/value pair in the Map, in insertion order.
   * @param fn - Function to be called
   */
  forEach(
    callbackfn: (value: V, key: K, map: Map<K, V>) => void,
    thisArg?: unknown,
  ): void {
    this.data.forEach(callbackfn, thisArg);
  }

  /**
   * Creates a new ObservableMap with the results of calling a provided function on every element.
   * 
   * @template U The type of values in the new map
   * @param callbackfn - Function that produces a value for the new map
   * @returns A new ObservableMap with each value transformed by the function
   */
  map<U>(callbackfn: (value: V, key: K, map: this) => U): ObservableMap<K, U> {
    return new ObservableMap<K, U>(Array.from(this.entries()).map(([key, value]) => [key, callbackfn(value, key, this)]));
  }

  /**
   * Creates a new ObservableMap with all elements that pass the test.
   *
   * @param predicate - Function to test each entry of the map
   * @returns A new ObservableMap with the entries that passed the test
   */
  filter(
    predicate: (value: V, key: K, map: this) => boolean,
  ): ObservableMap<K, V> {
    const result = new ObservableMap<K, V>();
    for (const [key, value] of this.entries()) {
      if (predicate(value, key, this)) {
        result.set(key, value);
      }
    }
    return result;
  }

  /**
   * Iterator implementation.
   */
  *[Symbol.iterator](): IterableIterator<[K, V]> {
    yield* this.data.entries();
  }

  /**
   * Converts the map to a plain object.
   * @returns A plain object with the same entries as the map.
   */
  toObject(): Record<string | symbol, V> {
    return this.data.entries().reduce((obj, [key, value]) => {
      obj[key as string | symbol] = value;
      return obj;
    }, {} as Record<string | symbol, V>);
  }

  /**
   * Converts the map to a JSON-serializable format.
   * Note: Values must be JSON-serializable.
   * @returns An array of entries suitable for JSON serialization
   */
  toJSON(): Array<[string, unknown]> {
    return Array.from(this.data.entries()).map(([key, value]) => [
      String(key),
      value,
    ]);
  }
}
