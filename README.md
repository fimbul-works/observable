# @fimbul-works/observable

A lightweight, type-safe Observable primitives library for TypeScript that enables reactive programming with strong typing support.

[![npm version](https://badge.fury.io/js/%40fimbul-works%2Fobservable.svg)](https://www.npmjs.com/package/@fimbul-works/observable)
[![TypeScript](https://badges.frapsoft.com/typescript/code/typescript.svg?v=101)](https://github.com/microsoft/TypeScript)
[![Bundle Size](https://img.shields.io/bundlephobia/minzip/@fimbul-works/observable)](https://bundlephobia.com/package/@fimbul-works/observable)

## Design

Signals, events, and change notifications run synchronously. Application code owns asynchronous work and handles its failures. If a handler returns a promise, dispatch continues immediately. `Signal` logs synchronous handler exceptions and continues dispatching.

## Installation

```bash
npm install @fimbul-works/observable
```

or

```bash
yarn add @fimbul-works/observable
```

## Usage

### Signal

A typed publish/subscribe primitive for a single payload type.

```typescript
import { Signal } from '@fimbul-works/observable';

const signal = new Signal<string>();

const cleanup = signal.connect((message) => console.log(message));
signal.once((message) => console.log('First message', message));

signal.emit('Hello!'); // 2 handlers completed
cleanup();
```

### EventEmitter

A typed dispatcher for named events. Use `on` for repeated delivery and `once` for the next emission of an event. Both return a cleanup function.

```typescript
import { EventEmitter } from '@fimbul-works/observable';

interface AppEvents {
  userLogin: { userId: string; timestamp: number };
  notify: string;
}

const events = new EventEmitter<AppEvents>();
const cleanup = events.on('userLogin', ({ userId }) => console.log(userId));
events.once('userLogin', ({ userId }) => console.log('First login', userId));

events.emit('userLogin', { userId: 'alice', timestamp: Date.now() });
events.emit('userLogin', { userId: 'bob', timestamp: Date.now() });
cleanup();
```

### ObservableValue

A value container with change notifications and derived values. It compares values with `Object.is` by default. Pass an `isEqual` function in the constructor options to customize equality.

```typescript
import { ObservableValue } from '@fimbul-works/observable';

const counter = new ObservableValue(0);
const doubled = counter.map((value) => value * 2);

const cleanup = doubled.subscribe((value) => console.log(value)); // 0
counter.set(1); // 2
counter.set((current) => current + 1); // 4
cleanup();
```

### ObservableMap

A map with notifications for additions, updates, deletions, and clears.

```typescript
import { ObservableMap } from '@fimbul-works/observable';

const scores = new ObservableMap<string, number>();
const cleanup = scores.onChange(({ type, key, value }) => {
  console.log(type, key, value);
});

scores.set('alice', 10);
scores.set('alice', (current) => current + 1);
scores.delete('alice');
cleanup();
```

### ObservableSet

A set with notifications for additions, deletions, and clears.

```typescript
import { ObservableSet } from '@fimbul-works/observable';

const activeUsers = new ObservableSet<string>();
const cleanup = activeUsers.onChange(({ type, key }) => console.log(type, key));

activeUsers.add('alice').add('bob');
activeUsers.delete('alice');
activeUsers.clear();
cleanup();
```

### ObservableRegistry

An observable map with operations for uniquely registering and updating entries. `register` throws on duplicate keys, and `get` throws on a missing entry by default. Use `get(key, false)` for an optional lookup.

```typescript
import { ObservableRegistry } from '@fimbul-works/observable';

const plugins = new ObservableRegistry<string, { level: string }>();

plugins.register('logger', { level: 'info' });
plugins.updateWith('logger', (current) => ({ ...current, level: 'debug' }));
console.log(plugins.get('logger'));
plugins.unregister('logger');
```

## Documentation

For full type signatures and module documentation, refer to the generated [API documentation](docs/API.md).

## License

MIT License - See [LICENSE](LICENSE) file for details.

---

Built with ⚡ by [FimbulWorks](https://github.com/fimbul-works)
