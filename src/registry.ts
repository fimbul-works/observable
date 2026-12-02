import { isUndef } from "@fimbul-works/hvat";
import { ObservableMap } from "./map.js";

/**
 * A strict key-value registry that enforces unique registration and required existence.
 * Extends ObservableMap to provide change notifications while adding stricter guarantees.
 *
 * @template K The type of keys in the registry
 * @template V The type of values in the registry
 */
export class ObservableRegistry<K, V> extends ObservableMap<K, V> {
  /**
   * Registers a new key-value pair in the registry.
   * Throws an error if the key is already registered.
   *
   * @param key - The key to register
   * @param value - The value to associate with the key
   * @returns The registry instance for method chaining
   * @throws Error if the key is already registered
   */
  register(key: K, value: V): this {
    if (this.has(key)) {
      throw new Error(`Already registered: ${String(key)}`);
    }
    return this.set(key, value);
  }

  /**
   * Removes a registered key-value pair from the registry.
   *
   * @param key - The key to unregister
   * @returns {boolean} True if the key was unregistered, false if it wasn't registered
   */
  unregister(key: K): boolean {
    return this.delete(key);
  }

  /**
   * Retrieves a value from the registry by its key.
   * Unlike the parent ObservableMap, this method throws if the key doesn't exist
   * unless throwErrorOnMissing is set to false.
   * 
   * @param key - The key to look up
   * @param throwErrorOnMissing - Throws error when a key is registered if true
   * @returns {V} The value associated with the key
   * @throws Errorr if the key is not registered
   * @override
   */
  get(key: K, throwErrorOnMissing = true): V | undefined {
    const value = super.get(key);
    if (isUndef(value) && throwErrorOnMissing) {
      throw new Error(`Not registered: ${String(key)}`);
    }
    return value;
  }

  /**
   * Updates a registered value if it exists.
   * Unlike set(), this method throws if the key doesn't exist,
   * unless throwErrorOnMissing is set to false.
   * 
   * @param key - The key to update.
   * @param value - The new value to associate with the key.
   * @returns The registry instance for method chaining.
   * @throws Error if the key is not registered.
   */
  update(key: K, value: V): this {
    if (!this.has(key)) {
      throw new Error(`Not registered: ${String(key)}`);
    }
    return this.set(key, value);
  }

  /**
   * Updates a registered value using a transformation function.
   * Throws if the key doesn't exist.
   * 
   * @param key - The key to update
   * @param updateFn - Function that receives the current value and returns the new value
   * @returns The registry instance for method chaining
   * @throws Error if the key is not registered
   */
  updateWith(key: K, updateFn: (currentValue: V) => V): this {
    return this.set(key, updateFn(this.get(key) as V));
  }

  /**
   * Checks if all provided keys are registered.
   * 
   * @param keys - The keys to check.
   * @returns `true` if all keys are registered, `false` otherwise.
   */
  hasAll(keys: Iterable<K>): boolean {
    for (const key of keys) {
      if (!this.has(key)) {
        return false;
      }
    }
    return true;
  }
}
