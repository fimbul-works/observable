import { isFn } from "@fimbul-works/hvat";
import { Signal } from "./signal.js";
import type { CleanupFunction, Observable } from "./types.js";

/**
 * Options for configuring the behavior of an ObservableValue.
 * @template T The type of value being stored and observed.
 * @property isEqual Optional function to determine equality between two values of type T. If not provided, defaults to `Object.is`.
 */
export interface ObservableValueOptions<T> {
  isEqual?: (a: T, b: T) => boolean;
}

/**
 * Represents a value that can be observed for changes.
 * Notifies observers whenever the value is updated.
 *
 * @template T The type of value being stored and observed
 */
export class ObservableValue<T> implements Observable<T> {
  /** Internal signal used to emit value changes */
  protected signal = new Signal<T>();

  /** The current value being stored */
  protected value: T;

  /** Function to determine equality between two values of type T */
  protected isEqual: (a: T, b: T) => boolean;

  /**
   * Creates a new ObservableValue instance.
   * @param initial - The initial value to store
   */
  constructor(initial: T, options: ObservableValueOptions<T> = {}) {
    this.value = initial;
    this.isEqual = options.isEqual ?? Object.is;
  }

  /**
   * Retrieves the current value.
   * @returns {T} The current stored value
   */
  get(): T {
    return this.value;
  }

  /**
   * Updates the stored value and notifies observers.
   * If the new value is equal to the current value (as determined by the `isEqual` function), observers will not be notified.
   * @param newValue - The new value to store or a function that takes the current value and returns the new value.
   * @returns `this` for method chaining.
   */
  set(newValue: T | ((current: T) => T)): this {
    if (isFn(newValue)) {
      newValue = newValue(this.value);
    }
    if (!this.isEqual(this.value, newValue)) {
      this.value = newValue;
      this.signal.emit(newValue);
    }
    return this;
  }

  /**
   * Subscribes to value changes and immediately receives the current value.
   * @param fn - Function to be called with the current value and subsequent changes
   * @returns A cleanup function that removes the event handler
   */
  subscribe(fn: (value: T) => void): CleanupFunction {
    fn(this.value); // Immediate call with current value
    return this.onChange(fn);
  }

  /**
   * Registers a function to be called when the value changes.
   * @param fn - Function to be called with the new value
   * @returns A cleanup function that removes the event handler
   */
  onChange(fn: (value: T) => void): CleanupFunction {
    return this.signal.connect(fn);
  }

  /**
   * Returns the number of active subscribers.
   * @returns {number} The number of active subscribers
   */
  get subscriberCount(): number {
    return this.signal.subscriberCount;
  }

  /**
   * Creates a derived ObservableValue that transforms the current value using a provided function.
   * The derived ObservableValue will update whenever the original value changes.
   *
   * @template D The type of the derived value.
   * @param transform - Function to transform the current value into the derived value.
   * @param options - Optional configuration for the derived ObservableValue.
   * @returns A new ObservableValue instance representing the derived value.
   */
  map<D>(transform: (value: T) => D, options: ObservableValueOptions<D> = {}): ObservableValue<D> {
    const derived = new ObservableValue<D>(transform(this.value), options);
    this.onChange((value) => derived.set(transform(value)));
    return derived;
  }
}
