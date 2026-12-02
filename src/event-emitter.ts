import { Signal } from "./signal.js";
import type { CleanupFunction, EventHandler } from "./types.js";

/**
 * A strongly-typed event emitter that manages event subscriptions and emissions.
 * Supports both synchronous and asynchronous event handlers.
 *
 * @template EventMap - Defines the mapping of event names to their data types.
 */
export class EventEmitter<EventMap = Record<string, unknown>> {
  /**
   * Internal map of event signals, where each signal corresponds to an event type.
   * @private
   */
  private signals = new Map<
    keyof EventMap,
    Signal<EventMap[keyof EventMap]>
  >();

  /**
   * Subscribes to an event with a callback function.
   *
   * @template K - The event key type.
   * @param event - The event to subscribe to.
   * @param fn - The function to be called when the event is emitted.
   * @returns A cleanup function that removes the handler when called.
   */
  on<K extends keyof EventMap = keyof EventMap, R = void>(
    event: K,
    fn: EventHandler<EventMap[K], R>,
  ): CleanupFunction {
    if (!this.signals.has(event)) {
      this.signals.set(event, new Signal<EventMap[keyof EventMap]>());
    }
    const signal = this.signals.get(event)!;
    return signal.connect(fn as EventHandler<EventMap[keyof EventMap], R>);
  }

  /**
   * Subscribes to an event with a callback function, but only for the next occurrence of the event.
   *
   * @template K - The event key type.
   * @param event - The event to subscribe to.
   * @param fn - The function to be called when the event is emitted.
   * @returns A cleanup function that removes the handler when called.
   */
  once<K extends keyof EventMap = keyof EventMap, R = void>(
    event: K,
    fn: EventHandler<EventMap[K], R>,
  ): CleanupFunction {
    if (!this.signals.has(event)) {
      this.signals.set(event, new Signal<EventMap[keyof EventMap]>());
    }
    const signal = this.signals.get(event)!;
    return signal.once(fn as EventHandler<EventMap[keyof EventMap], R>);
  }

  /**
   * Unsubscribes a callback function from an event.
   * @template K - The event key type.
   * @template R - The return type of the handler).
   * @param event - The event to unsubscribe from.
   * @param fn - The function to remove.
   */
  off<K extends keyof EventMap, R = void>(
    event: K,
    fn: EventHandler<EventMap[K], void | Promise<void>>,
  ): void {
    const signal = this.signals.get(event);
    if (signal) {
      signal.disconnect(
        fn as EventHandler<EventMap[keyof EventMap], R>,
      );
    } else {
      console.warn(`No handlers registered for event: ${String(event)}`);
    }
  }

  /**
   * Emits an event with the provided data.
   * This method runs synchronously and doesn't wait for any promises returned by handlers.
   *
   * @template K - The event key type.
   * @param event - The event to emit.
   * @param data - The data to pass to event handlers.
   * @returns {this} The event emitter instance for method chaining.
   */
  emit<K extends keyof EventMap>(event: K, data?: EventMap[K]): this {
    const signal = this.signals.get(event);
    if (signal) {
      signal.emit(data as EventMap[K]);
    } else {
      console.warn(`No handlers registered for event: ${String(event)}`);
    }
    return this;
  }

  /**
   * Returns an array of all registered event names.
   * @returns {Array<keyof EventMap>} An array containing all event names.
   */
  get events(): Array<keyof EventMap> {
    return Array.from(this.signals.keys());
  }

  /**
   * Returns the number of active subscribers.
   * @returns A record mapping each event to its subscriber count.
   */
  get subscriberCount(): Record<keyof EventMap, number> {
    const counts: Record<keyof EventMap, number> = {} as Record<keyof EventMap, number>;
    for (const [event, signal] of this.signals.entries()) {
      counts[event] = signal.subscriberCount;
    }
    return counts;
  }

  /**
   * Cleans up all event subscriptions and releases resources.
   * Call this method when the event emitter is no longer needed.
   */
  destroy(): void {
    for (const signal of this.signals.values()) {
      signal.destroy();
    }
    this.signals.clear();
  }
}
