import { Signal } from "./signal.js";
import type { CleanupFunction, CollectionEvent, EventHandler, Observable } from "./types.js";

/**
 * An observable Set implementation that emits events when its contents change.
 * Uses boolean values in events to indicate presence in the set.
 *
 * @template T The type of values stored in the set
 */
export class ObservableSet<T>
  implements Observable<CollectionEvent<T, boolean, ObservableSet<T>>>
{
  /** Internal signal used to emit collection events */
  protected signal = new Signal<CollectionEvent<T, boolean, ObservableSet<T>>>();

  /** Internal set instance that stores the actual data */
  protected data = new Set<T>();

  /**
   * Creates a new ObservableSet instance.
   * @param values - Optional initial values for the set
   */
  constructor(values: Iterable<T> = []) {
    for (const value of values) {
      this.data.add(value);
    }
  }

  /**
   * @returns the number of (unique) elements in Set.
   */
  get size(): number {
    return this.data.size;
  }

  /**
   * Adds a value to the set and emits an add event if it wasn't already present.
   * @param value - The value to add to the set
   * @returns {this} The set instance for method chaining
   */
  add(value: T): this {
    const exists = this.data.has(value);
    this.data.add(value);

    if (!exists) {
      this.signal.emit({
        type: "add",
        key: value,
        value: true,
        collection: this,
      });
    }

    return this;
  }

  /**
   * Removes a value from the set and emits a delete event if it was present.
   * @param value - The value to remove from the set
   * @returns {boolean} True if the value was removed, false if it wasn't in the set
   */
  delete(value: T): boolean {
    const result = this.data.delete(value);

    if (result) {
      this.signal.emit({
        type: "delete",
        key: value,
        oldValue: true,
        collection: this,
      });
    }

    return result;
  }

  /**
   * Checks if a value exists in the set.
   *
   * @param value - The value to check
   * @returns {boolean} True if the value exists in the set, false otherwise
   */
  has(value: T): boolean {
    return this.data.has(value);
  }

  /**
   * Removes all values from the set and emits a clear event.
   */
  clear(): void {
    if (!this.data.size) return;

    this.data.clear();

    this.signal.emit({
      type: "clear",
      key: undefined as T,
      collection: this,
    });
  }

  /**
   * Returns an iterator over the set's values.
   * 
   * @returns An iterator over the set's values.
   */
  values(): SetIterator<T> {
    return this.data.values();
  }

  /**
   * Registers a function to be called when the set changes.
   * 
   * @param fn - Function to be called with collection events.
   * @returns A cleanup function that removes the event handler.
   */
  onChange(fn: EventHandler<CollectionEvent<T, boolean, ObservableSet<T>>, void>): CleanupFunction {
    return this.signal.connect(fn);
  }

  /**
   * Creates a new Set containing all the elements from this set and the other set.
   * 
   * @param other - The other set to union with.
   * @returns A new ObservableSet containing the union.
   */
  union(other: Set<T> | ObservableSet<T>): ObservableSet<T> {
    const result = new ObservableSet<T>(this);
    for (const value of other) {
      result.add(value);
    }
    return result;
  }

  /**
   * Creates a new Set containing elements present in both this set and the other set.
   * 
   * @param other - The other set to intersect with.
   * @returns A new ObservableSet containing the intersection.
   */
  intersection(other: Set<T> | ObservableSet<T>): ObservableSet<T> {
    const result = new ObservableSet<T>();
    for (const value of this) {
      if (other.has(value)) {
        result.add(value);
      }
    }
    return result;
  }

  /**
   * Creates a new Set containing elements in this set that are not in the other set.
   * 
   * @param other - The other set to difference with.
   * @returns A new ObservableSet containing the difference.
   */
  difference(other: Set<T> | ObservableSet<T>): ObservableSet<T> {
    const result = new ObservableSet<T>();
    for (const value of this) {
      if (!other.has(value)) {
        result.add(value);
      }
    }
    return result;
  }

  /**
   * Creates a new Set containing elements that are in either set but not both.
   * 
   * @param other - The other set to compute symmetric difference with.
   * @returns A new ObservableSet containing the symmetric difference.
   */
  symmetricDifference(other: Set<T> | ObservableSet<T>): ObservableSet<T> {
    const result = new ObservableSet<T>();

    for (const value of this) {
      if (!other.has(value)) {
        result.add(value);
      }
    }

    for (const value of other) {
      if (!this.has(value)) {
        result.add(value);
      }
    }

    return result;
  }

  /**
   * Checks if this set is a subset of another set.
   * 
   * @param other - The other set to check against
   * @returns `true` if this set is a subset of the other set, `false` otherwise.
   */
  isSubsetOf(other: Set<T> | ObservableSet<T>): boolean {
    for (const value of this) {
      if (!other.has(value)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Checks if this set is a superset of another set.
   * 
   * @param other - The other set to check against.
   * @returns `true` if this set is a superset of the other set, `false` otherwise.
   */
  isSupersetOf(other: Set<T> | ObservableSet<T>): boolean {
    for (const value of other) {
      if (!this.has(value)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Checks if this set has no elements in common with another set.
   * 
   * @param other - The other set to check against.
   * @returns `true` if the sets are disjoint, `false` otherwise.
   */
  isDisjointFrom(other: Set<T> | ObservableSet<T>): boolean {
    for (const value of other) {
      if (this.has(value)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Executes a provided function once per each value in the Set.
   * 
   * @param callbackfn - Function to execute for each element.
   * @param thisArg - Value to use as this when executing callback. Defaults to the ObservableSet instance.
   */
  forEach(
    callbackfn: (value: T, value2: T, set: Set<T>) => void,
    thisArg: unknown = this,
  ): void {
    this.data.forEach(callbackfn, thisArg);
  }

  /**
   * Creates a new ObservableSet with transformed elements.
   * 
   * @template U The type of elements in the new set
   * @param transform - Function to transform each element
   * @returns A new ObservableSet with transformed elements
   */
  map<U>(transform: (value: T) => U): ObservableSet<U> {
    return new ObservableSet<U>(this.data.values().map(transform));
  }

  /**
   * Creates a new ObservableSet with elements that pass the test.
   * 
   * @param predicate - Function to test each element
   * @returns {ObservableSet<T>} A new filtered ObservableSet
   */
  filter(predicate: (value: T) => boolean): ObservableSet<T> {
    return new ObservableSet<T>(this.data.values().filter(predicate));
  }

  /**
   * Implements the Iterator protocol.
   */
  [Symbol.iterator](): IterableIterator<T> {
    return this.values();
  }

  /**
   * Converts the set to an array.
   * @returns {Array<T>} An array containing all elements
   */
  toArray(): T[] {
    return Array.from(this.data);
  }

  /**
   * Converts the set to a JSON-serializable format.
   * @returns {Array<T>} An array suitable for JSON serialization
   */
  toJSON(): T[] {
    return Array.from(this.data);
  }
}
