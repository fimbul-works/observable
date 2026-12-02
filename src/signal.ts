import type { CleanupFunction, EventHandler } from "./types.js";

/**
 * Signal class implements a publish/subscribe pattern for event handling with error management
 * and support for both synchronous and asynchronous operations.
 *
 * @template T The type of signal to emit
 * @template R The return type of handlers (void or Promise<void>)
 */
export class Signal<T, R = void> {
  /** Event handlers */
  protected handlers = new Set<EventHandler<T, R>>();

  /** One-time event handlers */
  protected onceHandlers = new Set<EventHandler<T, R>>();

  /**
   * Registers a callback function to be executed when the signal is emitted.
   * The callback can be synchronous or asynchronous (return a Promise).
   *
   * @param fn - Function to be called when the signal is emitted
   * @returns A cleanup function that removes the handler when called
   */
  connect(fn: EventHandler<T, R>): CleanupFunction {
    this.handlers.add(fn);
    return () => this.handlers.delete(fn);
  }

  /**
   * Registers a one-time callback function that will be automatically removed after being called.
   * The callback can be synchronous or asynchronous (return a Promise).
   *
   * @param fn - Function to be called once when the signal is emitted
   * @returns A cleanup function that removes the handler when called
   */
  once(fn: EventHandler<T, R>): CleanupFunction {
    this.onceHandlers.add(fn);
    return () => this.onceHandlers.delete(fn);
  }

  /**
   * Removes a previously registered callback function.
   * @param fn - The callback function to remove.
   * @returns this for method chaining
   */
  disconnect(fn: EventHandler<T, R>): this {
    this.handlers.delete(fn);
    this.onceHandlers.delete(fn);
    return this;
  }

  /**
   * Triggers the signal, executing all registered callbacks with the provided data.
   * This method runs synchronously and doesn't wait for any promises returned by handlers.
   *
   * @param data - The data to pass to the callback functions
   * @returns The number of handlers that were called
   */
  emit(data: T): number {
    let handlerCount = 0;

    // Handle regular subscribers
    for (const fn of this.handlers) {
      try {
        fn(data);
        handlerCount++;
      } catch (error) {
        console.error("Error in handler:", error);
      }
    }

    // Handle one-time subscribers
    for (const fn of this.onceHandlers) {
      try {
        fn(data);
        handlerCount++;
      } catch (error) {
        console.error("Error in one-time handler:", error);
      }
      finally {
        this.onceHandlers.delete(fn);
      }
    }

    return handlerCount;
  }

  /**
   * Returns the total number of registered subscribers (both regular and one-time).
   */
  get subscriberCount(): number {
    return this.handlers.size + this.onceHandlers.size;
  }

  /**
   * Cleans up all event subscriptions and releases resources.
   * Call this method when the signal is no longer needed.
   */
  destroy(): void {
    this.handlers.clear();
    this.onceHandlers.clear();
  }
}
