# @fimbul-works/observable

## Classes

### EventEmitter

A strongly-typed event emitter that manages event subscriptions and emissions.
Supports both synchronous and asynchronous event handlers.

#### Type Parameters

| Type Parameter | Default type | Description |
| ------ | ------ | ------ |
| <a id="type-parameter-eventmap"></a> `EventMap` | `Record`\<`string`, `unknown`\> | Defines the mapping of event names to their data types. |

#### Constructors

##### Constructor

```ts
new EventEmitter<EventMap>(): EventEmitter<EventMap>;
```

###### Returns

[`EventEmitter`](#eventemitter)\<`EventMap`\>

#### Accessors

##### events

###### Get Signature

```ts
get events(): (keyof EventMap)[];
```

Returns an array of all registered event names.

###### Returns

(keyof `EventMap`)[]

An array containing all event names.

##### subscriberCount

###### Get Signature

```ts
get subscriberCount(): Record<keyof EventMap, number>;
```

Returns the number of active subscribers.

###### Returns

`Record`\<keyof `EventMap`, `number`\>

A record mapping each event to its subscriber count.

#### Methods

##### destroy()

```ts
destroy(): void;
```

Cleans up all event subscriptions and releases resources.
Call this method when the event emitter is no longer needed.

###### Returns

`void`

##### emit()

```ts
emit<K>(event, data?): this;
```

Emits an event with the provided data.
This method runs synchronously and doesn't wait for any promises returned by handlers.

###### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-k"></a> `K` *extends* `string` \| `number` \| `symbol` | The event key type. |

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `event` | `K` | The event to emit. |
| `data?` | `EventMap`\[`K`\] | The data to pass to event handlers. |

###### Returns

`this`

The event emitter instance for method chaining.

##### off()

```ts
off<K, R>(event, fn): void;
```

Unsubscribes a callback function from an event.

###### Type Parameters

| Type Parameter | Default type | Description |
| ------ | ------ | ------ |
| <a id="type-parameter-k-1"></a> `K` *extends* `string` \| `number` \| `symbol` | - | The event key type. |
| <a id="type-parameter-r"></a> `R` | `void` | The return type of the handler). |

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `event` | `K` | The event to unsubscribe from. |
| `fn` | [`EventHandler`](#eventhandler)\<`EventMap`\[`K`\], `void` \| `Promise`\<`void`\>\> | The function to remove. |

###### Returns

`void`

##### on()

```ts
on<K, R>(event, fn): CleanupFunction;
```

Subscribes to an event with a callback function.

###### Type Parameters

| Type Parameter | Default type | Description |
| ------ | ------ | ------ |
| <a id="type-parameter-k-2"></a> `K` *extends* `string` \| `number` \| `symbol` | keyof `EventMap` | The event key type. |
| <a id="type-parameter-r-1"></a> `R` | `void` | - |

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `event` | `K` | The event to subscribe to. |
| `fn` | [`EventHandler`](#eventhandler)\<`EventMap`\[`K`\], `R`\> | The function to be called when the event is emitted. |

###### Returns

[`CleanupFunction`](#cleanupfunction)

A cleanup function that removes the handler when called.

##### once()

```ts
once<K, R>(event, fn): CleanupFunction;
```

Subscribes to an event with a callback function, but only for the next occurrence of the event.

###### Type Parameters

| Type Parameter | Default type | Description |
| ------ | ------ | ------ |
| <a id="type-parameter-k-3"></a> `K` *extends* `string` \| `number` \| `symbol` | keyof `EventMap` | The event key type. |
| <a id="type-parameter-r-2"></a> `R` | `void` | - |

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `event` | `K` | The event to subscribe to. |
| `fn` | [`EventHandler`](#eventhandler)\<`EventMap`\[`K`\], `R`\> | The function to be called when the event is emitted. |

###### Returns

[`CleanupFunction`](#cleanupfunction)

A cleanup function that removes the handler when called.

***

### ObservableMap

A Map implementation that notifies observers when its contents change.
Emits CollectionEvents for add, update, delete, and clear operations.

#### Extended by

- [`ObservableRegistry`](#observableregistry)

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-k-4"></a> `K` | The type of keys in the map |
| <a id="type-parameter-v"></a> `V` | The type of values in the map |

#### Implements

- [`Observable`](#observable)\<[`CollectionEvent`](#collectionevent)\<`K`, `V`, [`ObservableMap`](#observablemap)\<`K`, `V`\>\>\>

#### Constructors

##### Constructor

```ts
new ObservableMap<K, V>(entries?): ObservableMap<K, V>;
```

Creates a new ObservableMap instance.

###### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `entries?` | `Iterable`\<readonly \[`K`, `V`\]\> | `[]` | Optional initial entries for the map |

###### Returns

[`ObservableMap`](#observablemap)\<`K`, `V`\>

#### Properties

| Property | Modifier | Type | Description |
| ------ | ------ | ------ | ------ |
| <a id="property-data"></a> `data` | `protected` | `Map`\<`K`, `V`\> | Internal map instance that stores the actual data |
| <a id="property-signal"></a> `signal` | `protected` | [`Signal`](#signal)\<[`CollectionEvent`](#collectionevent)\<`K`, `V`, [`ObservableMap`](#observablemap)\<`K`, `V`\>\>, `void`\> | Internal signal used to emit collection events |

#### Accessors

##### size

###### Get Signature

```ts
get size(): number;
```

Returns the number of entries in the map.

###### Returns

`number`

#### Methods

##### \[iterator\]()

```ts
[iterator](): IterableIterator<[K, V]>;
```

Iterator implementation.

###### Returns

`IterableIterator`\<\[`K`, `V`\]\>

##### clear()

```ts
clear(): void;
```

Removes all entries from the map.

Emits a 'clear' event.

###### Returns

`void`

##### delete()

```ts
delete(key): boolean;
```

Removes a key and its associated value from the map.

Emits a 'delete' event if the key existed.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `K` | The key to remove |

###### Returns

`boolean`

True if the key was removed, false if it didn't exist

##### entries()

```ts
entries(): IterableIterator<[K, V]>;
```

Returns an iterator over the map's entries.

###### Returns

`IterableIterator`\<\[`K`, `V`\]\>

An iterator over the map's key-value pairs

##### filter()

```ts
filter(predicate): ObservableMap<K, V>;
```

Creates a new ObservableMap with all elements that pass the test.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `predicate` | (`value`, `key`, `map`) => `boolean` | Function to test each entry of the map |

###### Returns

[`ObservableMap`](#observablemap)\<`K`, `V`\>

A new ObservableMap with the entries that passed the test

##### forEach()

```ts
forEach(callbackfn, thisArg?): void;
```

Executes a provided function once per each key/value pair in the Map, in insertion order.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `callbackfn` | (`value`, `key`, `map`) => `void` |
| `thisArg?` | `unknown` |

###### Returns

`void`

##### get()

```ts
get(key): V | undefined;
```

Retrieves the value associated with a key.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `K` | The key to look up |

###### Returns

`V` \| `undefined`

The value associated with the key, or undefined if the key doesn't exist

##### has()

```ts
has(key): boolean;
```

Checks if a key exists in the map.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `K` | The key to check |

###### Returns

`boolean`

True if the key exists, false otherwise

##### keys()

```ts
keys(): IterableIterator<K>;
```

Returns an iterator over the map's keys.

###### Returns

`IterableIterator`\<`K`\>

An iterator over the map's keys

##### map()

```ts
map<U>(callbackfn): ObservableMap<K, U>;
```

Creates a new ObservableMap with the results of calling a provided function on every element.

###### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-u"></a> `U` | The type of values in the new map |

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `callbackfn` | (`value`, `key`, `map`) => `U` | Function that produces a value for the new map |

###### Returns

[`ObservableMap`](#observablemap)\<`K`, `U`\>

A new ObservableMap with each value transformed by the function

##### onChange()

```ts
onChange(fn): () => void;
```

Registers a function to be called when the map changes.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `fn` | (`event`) => `void` | Function to be called with collection events |

###### Returns

A cleanup function that removes the listener

() => `void`

###### Implementation of

[`Observable`](#observable).[`onChange`](#onchange-4)

##### set()

```ts
set(key, value): this;
```

Sets a value for the specified key in the map.
Emits an 'add' event for new entries or an 'update' event for existing ones.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `K` | The key to set. |
| `value` | `V` \| ((`current`) => `V`) | The value to associate with the key, or a function that takes the current value and returns the new value. |

###### Returns

`this`

The map instance for method chaining

##### toJSON()

```ts
toJSON(): [string, unknown][];
```

Converts the map to a JSON-serializable format.
Note: Values must be JSON-serializable.

###### Returns

\[`string`, `unknown`\][]

An array of entries suitable for JSON serialization

##### toObject()

```ts
toObject(): Record<string | symbol, V>;
```

Converts the map to a plain object.

###### Returns

`Record`\<`string` \| `symbol`, `V`\>

A plain object with the same entries as the map.

##### values()

```ts
values(): IterableIterator<V>;
```

Returns an iterator over the map's values.

###### Returns

`IterableIterator`\<`V`\>

An iterator over the map's values

***

### ObservableRegistry

A strict key-value registry that enforces unique registration and required existence.
Extends ObservableMap to provide change notifications while adding stricter guarantees.

#### Extends

- [`ObservableMap`](#observablemap)\<`K`, `V`\>

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-k-5"></a> `K` | The type of keys in the registry |
| <a id="type-parameter-v-1"></a> `V` | The type of values in the registry |

#### Constructors

##### Constructor

```ts
new ObservableRegistry<K, V>(entries?): ObservableRegistry<K, V>;
```

Creates a new ObservableMap instance.

###### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `entries?` | `Iterable`\<readonly \[`K`, `V`\]\> | `[]` | Optional initial entries for the map |

###### Returns

[`ObservableRegistry`](#observableregistry)\<`K`, `V`\>

###### Inherited from

[`ObservableMap`](#observablemap).[`constructor`](#constructor-1)

#### Properties

| Property | Modifier | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ | ------ |
| <a id="property-data-1"></a> `data` | `protected` | `Map`\<`K`, `V`\> | Internal map instance that stores the actual data | [`ObservableMap`](#observablemap).[`data`](#property-data) |
| <a id="property-signal-1"></a> `signal` | `protected` | [`Signal`](#signal)\<[`CollectionEvent`](#collectionevent)\<`K`, `V`, [`ObservableRegistry`](#observableregistry)\<`K`, `V`\>\>, `void`\> | Internal signal used to emit collection events | [`ObservableMap`](#observablemap).[`signal`](#property-signal) |

#### Accessors

##### size

###### Get Signature

```ts
get size(): number;
```

Returns the number of entries in the map.

###### Returns

`number`

###### Inherited from

[`ObservableMap`](#observablemap).[`size`](#size)

#### Methods

##### \[iterator\]()

```ts
[iterator](): IterableIterator<[K, V]>;
```

Iterator implementation.

###### Returns

`IterableIterator`\<\[`K`, `V`\]\>

###### Inherited from

[`ObservableMap`](#observablemap).[`[iterator]`](#iterator)

##### clear()

```ts
clear(): void;
```

Removes all entries from the map.

Emits a 'clear' event.

###### Returns

`void`

###### Inherited from

[`ObservableMap`](#observablemap).[`clear`](#clear)

##### delete()

```ts
delete(key): boolean;
```

Removes a key and its associated value from the map.

Emits a 'delete' event if the key existed.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `K` | The key to remove |

###### Returns

`boolean`

True if the key was removed, false if it didn't exist

###### Inherited from

[`ObservableMap`](#observablemap).[`delete`](#delete)

##### entries()

```ts
entries(): IterableIterator<[K, V]>;
```

Returns an iterator over the map's entries.

###### Returns

`IterableIterator`\<\[`K`, `V`\]\>

An iterator over the map's key-value pairs

###### Inherited from

[`ObservableMap`](#observablemap).[`entries`](#entries)

##### filter()

```ts
filter(predicate): ObservableMap<K, V>;
```

Creates a new ObservableMap with all elements that pass the test.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `predicate` | (`value`, `key`, `map`) => `boolean` | Function to test each entry of the map |

###### Returns

[`ObservableMap`](#observablemap)\<`K`, `V`\>

A new ObservableMap with the entries that passed the test

###### Inherited from

[`ObservableMap`](#observablemap).[`filter`](#filter)

##### forEach()

```ts
forEach(callbackfn, thisArg?): void;
```

Executes a provided function once per each key/value pair in the Map, in insertion order.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `callbackfn` | (`value`, `key`, `map`) => `void` |
| `thisArg?` | `unknown` |

###### Returns

`void`

###### Inherited from

[`ObservableMap`](#observablemap).[`forEach`](#foreach)

##### get()

```ts
get(key, throwErrorOnMissing?): V | undefined;
```

Retrieves a value from the registry by its key.
Unlike the parent ObservableMap, this method throws if the key doesn't exist
unless throwErrorOnMissing is set to false.

###### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `key` | `K` | `undefined` | The key to look up |
| `throwErrorOnMissing?` | `boolean` | `true` | Throws error when a key is registered if true |

###### Returns

`V` \| `undefined`

The value associated with the key

###### Throws

Errorr if the key is not registered

###### Overrides

[`ObservableMap`](#observablemap).[`get`](#get)

##### has()

```ts
has(key): boolean;
```

Checks if a key exists in the map.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `K` | The key to check |

###### Returns

`boolean`

True if the key exists, false otherwise

###### Inherited from

[`ObservableMap`](#observablemap).[`has`](#has)

##### hasAll()

```ts
hasAll(keys): boolean;
```

Checks if all provided keys are registered.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `keys` | `Iterable`\<`K`\> | The keys to check. |

###### Returns

`boolean`

`true` if all keys are registered, `false` otherwise.

##### keys()

```ts
keys(): IterableIterator<K>;
```

Returns an iterator over the map's keys.

###### Returns

`IterableIterator`\<`K`\>

An iterator over the map's keys

###### Inherited from

[`ObservableMap`](#observablemap).[`keys`](#keys)

##### map()

```ts
map<U>(callbackfn): ObservableMap<K, U>;
```

Creates a new ObservableMap with the results of calling a provided function on every element.

###### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-u-1"></a> `U` | The type of values in the new map |

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `callbackfn` | (`value`, `key`, `map`) => `U` | Function that produces a value for the new map |

###### Returns

[`ObservableMap`](#observablemap)\<`K`, `U`\>

A new ObservableMap with each value transformed by the function

###### Inherited from

[`ObservableMap`](#observablemap).[`map`](#map)

##### onChange()

```ts
onChange(fn): () => void;
```

Registers a function to be called when the map changes.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `fn` | (`event`) => `void` | Function to be called with collection events |

###### Returns

A cleanup function that removes the listener

() => `void`

###### Inherited from

[`ObservableMap`](#observablemap).[`onChange`](#onchange)

##### register()

```ts
register(key, value): this;
```

Registers a new key-value pair in the registry.
Throws an error if the key is already registered.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `K` | The key to register |
| `value` | `V` | The value to associate with the key |

###### Returns

`this`

The registry instance for method chaining

###### Throws

Error if the key is already registered

##### set()

```ts
set(key, value): this;
```

Sets a value for the specified key in the map.
Emits an 'add' event for new entries or an 'update' event for existing ones.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `K` | The key to set. |
| `value` | `V` \| ((`current`) => `V`) | The value to associate with the key, or a function that takes the current value and returns the new value. |

###### Returns

`this`

The map instance for method chaining

###### Inherited from

[`ObservableMap`](#observablemap).[`set`](#set)

##### toJSON()

```ts
toJSON(): [string, unknown][];
```

Converts the map to a JSON-serializable format.
Note: Values must be JSON-serializable.

###### Returns

\[`string`, `unknown`\][]

An array of entries suitable for JSON serialization

###### Inherited from

[`ObservableMap`](#observablemap).[`toJSON`](#tojson)

##### toObject()

```ts
toObject(): Record<string | symbol, V>;
```

Converts the map to a plain object.

###### Returns

`Record`\<`string` \| `symbol`, `V`\>

A plain object with the same entries as the map.

###### Inherited from

[`ObservableMap`](#observablemap).[`toObject`](#toobject)

##### unregister()

```ts
unregister(key): boolean;
```

Removes a registered key-value pair from the registry.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `K` | The key to unregister |

###### Returns

`boolean`

True if the key was unregistered, false if it wasn't registered

##### update()

```ts
update(key, value): this;
```

Updates a registered value if it exists.
Unlike set(), this method throws if the key doesn't exist,
unless throwErrorOnMissing is set to false.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `K` | The key to update. |
| `value` | `V` | The new value to associate with the key. |

###### Returns

`this`

The registry instance for method chaining.

###### Throws

Error if the key is not registered.

##### updateWith()

```ts
updateWith(key, updateFn): this;
```

Updates a registered value using a transformation function.
Throws if the key doesn't exist.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `K` | The key to update |
| `updateFn` | (`currentValue`) => `V` | Function that receives the current value and returns the new value |

###### Returns

`this`

The registry instance for method chaining

###### Throws

Error if the key is not registered

##### values()

```ts
values(): IterableIterator<V>;
```

Returns an iterator over the map's values.

###### Returns

`IterableIterator`\<`V`\>

An iterator over the map's values

###### Inherited from

[`ObservableMap`](#observablemap).[`values`](#values)

***

### ObservableSet

An observable Set implementation that emits events when its contents change.
Uses boolean values in events to indicate presence in the set.

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-t"></a> `T` | The type of values stored in the set |

#### Implements

- [`Observable`](#observable)\<[`CollectionEvent`](#collectionevent)\<`T`, `boolean`, [`ObservableSet`](#observableset)\<`T`\>\>\>

#### Constructors

##### Constructor

```ts
new ObservableSet<T>(values?): ObservableSet<T>;
```

Creates a new ObservableSet instance.

###### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `values?` | `Iterable`\<`T`\> | `[]` | Optional initial values for the set |

###### Returns

[`ObservableSet`](#observableset)\<`T`\>

#### Properties

| Property | Modifier | Type | Description |
| ------ | ------ | ------ | ------ |
| <a id="property-data-2"></a> `data` | `protected` | `Set`\<`T`\> | Internal set instance that stores the actual data |
| <a id="property-signal-2"></a> `signal` | `protected` | [`Signal`](#signal)\<[`CollectionEvent`](#collectionevent)\<`T`, `boolean`, [`ObservableSet`](#observableset)\<`T`\>\>, `void`\> | Internal signal used to emit collection events |

#### Accessors

##### size

###### Get Signature

```ts
get size(): number;
```

###### Returns

`number`

the number of (unique) elements in Set.

#### Methods

##### \[iterator\]()

```ts
[iterator](): IterableIterator<T>;
```

Implements the Iterator protocol.

###### Returns

`IterableIterator`\<`T`\>

##### add()

```ts
add(value): this;
```

Adds a value to the set and emits an add event if it wasn't already present.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `value` | `T` | The value to add to the set |

###### Returns

`this`

The set instance for method chaining

##### clear()

```ts
clear(): void;
```

Removes all values from the set and emits a clear event.

###### Returns

`void`

##### delete()

```ts
delete(value): boolean;
```

Removes a value from the set and emits a delete event if it was present.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `value` | `T` | The value to remove from the set |

###### Returns

`boolean`

True if the value was removed, false if it wasn't in the set

##### difference()

```ts
difference(other): ObservableSet<T>;
```

Creates a new Set containing elements in this set that are not in the other set.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `other` | [`ObservableSet`](#observableset)\<`T`\> \| `Set`\<`T`\> | The other set to difference with. |

###### Returns

[`ObservableSet`](#observableset)\<`T`\>

A new ObservableSet containing the difference.

##### filter()

```ts
filter(predicate): ObservableSet<T>;
```

Creates a new ObservableSet with elements that pass the test.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `predicate` | (`value`) => `boolean` | Function to test each element |

###### Returns

[`ObservableSet`](#observableset)\<`T`\>

A new filtered ObservableSet

##### forEach()

```ts
forEach(callbackfn, thisArg?): void;
```

Executes a provided function once per each value in the Set.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `callbackfn` | (`value`, `value2`, `set`) => `void` | Function to execute for each element. |
| `thisArg?` | `unknown` | Value to use as this when executing callback. Defaults to the ObservableSet instance. |

###### Returns

`void`

##### has()

```ts
has(value): boolean;
```

Checks if a value exists in the set.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `value` | `T` | The value to check |

###### Returns

`boolean`

True if the value exists in the set, false otherwise

##### intersection()

```ts
intersection(other): ObservableSet<T>;
```

Creates a new Set containing elements present in both this set and the other set.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `other` | [`ObservableSet`](#observableset)\<`T`\> \| `Set`\<`T`\> | The other set to intersect with. |

###### Returns

[`ObservableSet`](#observableset)\<`T`\>

A new ObservableSet containing the intersection.

##### isDisjointFrom()

```ts
isDisjointFrom(other): boolean;
```

Checks if this set has no elements in common with another set.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `other` | [`ObservableSet`](#observableset)\<`T`\> \| `Set`\<`T`\> | The other set to check against. |

###### Returns

`boolean`

`true` if the sets are disjoint, `false` otherwise.

##### isSubsetOf()

```ts
isSubsetOf(other): boolean;
```

Checks if this set is a subset of another set.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `other` | [`ObservableSet`](#observableset)\<`T`\> \| `Set`\<`T`\> | The other set to check against |

###### Returns

`boolean`

`true` if this set is a subset of the other set, `false` otherwise.

##### isSupersetOf()

```ts
isSupersetOf(other): boolean;
```

Checks if this set is a superset of another set.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `other` | [`ObservableSet`](#observableset)\<`T`\> \| `Set`\<`T`\> | The other set to check against. |

###### Returns

`boolean`

`true` if this set is a superset of the other set, `false` otherwise.

##### map()

```ts
map<U>(transform): ObservableSet<U>;
```

Creates a new ObservableSet with transformed elements.

###### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-u-2"></a> `U` | The type of elements in the new set |

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `transform` | (`value`) => `U` | Function to transform each element |

###### Returns

[`ObservableSet`](#observableset)\<`U`\>

A new ObservableSet with transformed elements

##### onChange()

```ts
onChange(fn): CleanupFunction;
```

Registers a function to be called when the set changes.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `fn` | [`EventHandler`](#eventhandler)\<[`CollectionEvent`](#collectionevent)\<`T`, `boolean`, [`ObservableSet`](#observableset)\<`T`\>\>, `void`\> | Function to be called with collection events. |

###### Returns

[`CleanupFunction`](#cleanupfunction)

A cleanup function that removes the event handler.

###### Implementation of

[`Observable`](#observable).[`onChange`](#onchange-4)

##### symmetricDifference()

```ts
symmetricDifference(other): ObservableSet<T>;
```

Creates a new Set containing elements that are in either set but not both.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `other` | [`ObservableSet`](#observableset)\<`T`\> \| `Set`\<`T`\> | The other set to compute symmetric difference with. |

###### Returns

[`ObservableSet`](#observableset)\<`T`\>

A new ObservableSet containing the symmetric difference.

##### toArray()

```ts
toArray(): T[];
```

Converts the set to an array.

###### Returns

`T`[]

An array containing all elements

##### toJSON()

```ts
toJSON(): T[];
```

Converts the set to a JSON-serializable format.

###### Returns

`T`[]

An array suitable for JSON serialization

##### union()

```ts
union(other): ObservableSet<T>;
```

Creates a new Set containing all the elements from this set and the other set.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `other` | [`ObservableSet`](#observableset)\<`T`\> \| `Set`\<`T`\> | The other set to union with. |

###### Returns

[`ObservableSet`](#observableset)\<`T`\>

A new ObservableSet containing the union.

##### values()

```ts
values(): SetIterator<T>;
```

Returns an iterator over the set's values.

###### Returns

`SetIterator`\<`T`\>

An iterator over the set's values.

***

### ObservableValue

Represents a value that can be observed for changes.
Notifies observers whenever the value is updated.

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-t-1"></a> `T` | The type of value being stored and observed |

#### Implements

- [`Observable`](#observable)\<`T`\>

#### Constructors

##### Constructor

```ts
new ObservableValue<T>(initial, options?): ObservableValue<T>;
```

Creates a new ObservableValue instance.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `initial` | `T` | The initial value to store |
| `options?` | [`ObservableValueOptions`](#observablevalueoptions)\<`T`\> | - |

###### Returns

[`ObservableValue`](#observablevalue)\<`T`\>

#### Properties

| Property | Modifier | Type | Description |
| ------ | ------ | ------ | ------ |
| <a id="property-isequal"></a> `isEqual` | `protected` | (`a`, `b`) => `boolean` | Function to determine equality between two values of type T |
| <a id="property-signal-3"></a> `signal` | `protected` | [`Signal`](#signal)\<`T`, `void`\> | Internal signal used to emit value changes |
| <a id="property-value"></a> `value` | `protected` | `T` | The current value being stored |

#### Accessors

##### subscriberCount

###### Get Signature

```ts
get subscriberCount(): number;
```

Returns the number of active subscribers.

###### Returns

`number`

The number of active subscribers

#### Methods

##### get()

```ts
get(): T;
```

Retrieves the current value.

###### Returns

`T`

The current stored value

##### map()

```ts
map<D>(transform, options?): ObservableValue<D>;
```

Creates a derived ObservableValue that transforms the current value using a provided function.
The derived ObservableValue will update whenever the original value changes.

###### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-d"></a> `D` | The type of the derived value. |

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `transform` | (`value`) => `D` | Function to transform the current value into the derived value. |
| `options?` | [`ObservableValueOptions`](#observablevalueoptions)\<`D`\> | Optional configuration for the derived ObservableValue. |

###### Returns

[`ObservableValue`](#observablevalue)\<`D`\>

A new ObservableValue instance representing the derived value.

##### onChange()

```ts
onChange(fn): CleanupFunction;
```

Registers a function to be called when the value changes.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `fn` | (`value`) => `void` | Function to be called with the new value |

###### Returns

[`CleanupFunction`](#cleanupfunction)

A cleanup function that removes the event handler

###### Implementation of

[`Observable`](#observable).[`onChange`](#onchange-4)

##### set()

```ts
set(newValue): this;
```

Updates the stored value and notifies observers.
If the new value is equal to the current value (as determined by the `isEqual` function), observers will not be notified.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `newValue` | `T` \| ((`current`) => `T`) | The new value to store or a function that takes the current value and returns the new value. |

###### Returns

`this`

`this` for method chaining.

##### subscribe()

```ts
subscribe(fn): CleanupFunction;
```

Subscribes to value changes and immediately receives the current value.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `fn` | (`value`) => `void` | Function to be called with the current value and subsequent changes |

###### Returns

[`CleanupFunction`](#cleanupfunction)

A cleanup function that removes the event handler

***

### Signal

Signal class implements a publish/subscribe pattern for event handling with error management
and support for both synchronous and asynchronous operations.

#### Type Parameters

| Type Parameter | Default type | Description |
| ------ | ------ | ------ |
| <a id="type-parameter-t-2"></a> `T` | - | The type of signal to emit |
| <a id="type-parameter-r-3"></a> `R` | `void` | The return type of handlers (void or Promise<void>) |

#### Constructors

##### Constructor

```ts
new Signal<T, R>(): Signal<T, R>;
```

###### Returns

[`Signal`](#signal)\<`T`, `R`\>

#### Properties

| Property | Modifier | Type | Description |
| ------ | ------ | ------ | ------ |
| <a id="property-handlers"></a> `handlers` | `protected` | `Set`\<[`EventHandler`](#eventhandler)\<`T`, `R`\>\> | Event handlers |
| <a id="property-oncehandlers"></a> `onceHandlers` | `protected` | `Set`\<[`EventHandler`](#eventhandler)\<`T`, `R`\>\> | One-time event handlers |

#### Accessors

##### subscriberCount

###### Get Signature

```ts
get subscriberCount(): number;
```

Returns the total number of registered subscribers (both regular and one-time).

###### Returns

`number`

#### Methods

##### connect()

```ts
connect(fn): CleanupFunction;
```

Registers a callback function to be executed when the signal is emitted.
The callback can be synchronous or asynchronous (return a Promise).

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `fn` | [`EventHandler`](#eventhandler)\<`T`, `R`\> | Function to be called when the signal is emitted |

###### Returns

[`CleanupFunction`](#cleanupfunction)

A cleanup function that removes the handler when called

##### destroy()

```ts
destroy(): void;
```

Cleans up all event subscriptions and releases resources.
Call this method when the signal is no longer needed.

###### Returns

`void`

##### disconnect()

```ts
disconnect(fn): this;
```

Removes a previously registered callback function.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `fn` | [`EventHandler`](#eventhandler)\<`T`, `R`\> | The callback function to remove. |

###### Returns

`this`

this for method chaining

##### emit()

```ts
emit(data): number;
```

Triggers the signal, executing all registered callbacks with the provided data.
This method runs synchronously and doesn't wait for any promises returned by handlers.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | `T` | The data to pass to the callback functions |

###### Returns

`number`

The number of handlers that were called

##### once()

```ts
once(fn): CleanupFunction;
```

Registers a one-time callback function that will be automatically removed after being called.
The callback can be synchronous or asynchronous (return a Promise).

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `fn` | [`EventHandler`](#eventhandler)\<`T`, `R`\> | Function to be called once when the signal is emitted |

###### Returns

[`CleanupFunction`](#cleanupfunction)

A cleanup function that removes the handler when called

## Interfaces

### Observable

Base interface for all observable types

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t-3"></a> `T` |

#### Methods

##### onChange()

```ts
onChange(handler): void;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `handler` | [`EventHandler`](#eventhandler)\<`T`\> |

###### Returns

`void`

***

### ObservableValueOptions

Options for configuring the behavior of an ObservableValue.

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-t-4"></a> `T` | The type of value being stored and observed. |

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-isequal-1"></a> `isEqual?` | (`a`, `b`) => `boolean` | Optional function to determine equality between two values of type T. If not provided, defaults to `Object.is`. |

## Type Aliases

### CleanupFunction

```ts
type CleanupFunction = () => void;
```

Cleanup function type, used to remove event handlers or perform other cleanup tasks.

#### Returns

`void`

void.

***

### CollectionEvent

```ts
type CollectionEvent<K, V, C> = {
  collection: C;
  key: K;
  oldValue?: V;
  type: "add" | "update" | "delete" | "clear";
  value?: V;
};
```

Events that can occur on a collection

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-k-6"></a> `K` |
| <a id="type-parameter-v-2"></a> `V` |
| <a id="type-parameter-c"></a> `C` |

#### Properties

##### collection

```ts
collection: C;
```

##### key

```ts
key: K;
```

##### oldValue?

```ts
oldValue?: V;
```

##### type

```ts
type: "add" | "update" | "delete" | "clear";
```

##### value?

```ts
value?: V;
```

***

### ErrorHandler

```ts
type ErrorHandler<T> = (error) => Promise<void> | void;
```

Error handler function type.

#### Type Parameters

| Type Parameter | Default type | Description |
| ------ | ------ | ------ |
| <a id="type-parameter-t-5"></a> `T` | `Error` | The error type (must extend Error, defaults to Error) |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `error` | `T` | The error object to handle |

#### Returns

`Promise`\<`void`\> \| `void`

A Promise that resolves to void, or void

***

### EventHandler

```ts
type EventHandler<T, R> = (data) => R;
```

Type for event handlers that can be synchronous or asynchronous

#### Type Parameters

| Type Parameter | Default type | Description |
| ------ | ------ | ------ |
| <a id="type-parameter-t-6"></a> `T` | `unknown` | The data type for the event |
| <a id="type-parameter-r-4"></a> `R` | `void` | The return type (void for sync, Promise<void> for async, or any other return type) |

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | `T` |

#### Returns

`R`
