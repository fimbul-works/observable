import {
  beforeEach,
  describe,
  expect,
  it,
  type MockedFunction,
  vi,
} from "vitest";
import { Signal } from "./signal.js";
import type { EventHandler } from "./types.js";

describe("Signal", () => {
  let signal: Signal<string>;
  let mockCallback: MockedFunction<EventHandler>;

  beforeEach(() => {
    signal = new Signal<string>();
    mockCallback = vi.fn();
  });

  describe("connect/disconnect", () => {
    it("should register and remove a callback", () => {
      signal.connect(mockCallback);
      signal.emit("test");
      expect(mockCallback).toHaveBeenCalledWith("test");

      signal.disconnect(mockCallback);
      signal.emit("test2");
      expect(mockCallback).toHaveBeenCalledTimes(1);
    });

    it("should return cleanup function from connect", () => {
      const cleanup = signal.connect(mockCallback);
      signal.emit("test");
      expect(mockCallback).toHaveBeenCalledWith("test");

      cleanup();
      signal.emit("test2");
      expect(mockCallback).toHaveBeenCalledTimes(1);
    });
  });

  describe("once", () => {
    it("should execute callback only once", () => {
      signal.once(mockCallback);

      signal.emit("test1");
      signal.emit("test2");

      expect(mockCallback).toHaveBeenCalledTimes(1);
      expect(mockCallback).toHaveBeenCalledWith("test1");
    });

    it("should return cleanup function", () => {
      const cleanup = signal.once(mockCallback);
      cleanup();

      signal.emit("test");
      expect(mockCallback).not.toHaveBeenCalled();
    });
  });

  describe("emit", () => {
    it("should return number of handled callbacks", () => {
      const mockCallback2 = vi.fn();
      signal.connect(mockCallback);
      signal.connect(mockCallback2);

      const handlerCount = signal.emit("test");
      expect(handlerCount).toBe(2);
    });

    it("should maintain callback order", () => {
      const order: number[] = [];
      signal.connect(() => {
        order.push(1);
      });
      signal.connect(() => {
        order.push(2);
      });
      signal.connect(() => {
        order.push(3);
      });

      signal.emit("test");
      expect(order).toEqual([1, 2, 3]);
    });
  });

  describe("destroy", () => {
    it("should disconnect all listeners", () => {
      const mockCallback2 = vi.fn();
      const mockCallback3 = vi.fn();

      signal.connect(mockCallback);
      signal.connect(mockCallback2);
      signal.once(mockCallback3);

      expect(signal.subscriberCount).toEqual(3);

      signal.destroy();

      expect(signal.subscriberCount).toEqual(0);
    });
  });

  describe("utility methods", () => {
    it("should report correct listener count", () => {
      expect(signal.subscriberCount).toBe(0);

      signal.connect(mockCallback);
      expect(signal.subscriberCount).toBe(1);

      signal.once(() => {});
      expect(signal.subscriberCount).toBe(2);

      signal.disconnect(mockCallback);
      expect(signal.subscriberCount).toBe(1);
    });
  });

  describe("type safety", () => {
    it("should work with different data types", () => {
      const numberSignal = new Signal<number>();
      const numberCallback = vi.fn();
      numberSignal.connect(numberCallback);
      numberSignal.emit(42);
      expect(numberCallback).toHaveBeenCalledWith(42);

      const objectSignal = new Signal<{ id: number; name: string }>();
      const objectCallback = vi.fn();
      objectSignal.connect(objectCallback);
      objectSignal.emit({ id: 1, name: "test" });
      expect(objectCallback).toHaveBeenCalledWith({ id: 1, name: "test" });
    });
  });
});
