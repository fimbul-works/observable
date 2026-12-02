import {
  beforeEach,
  describe,
  expect,
  it,
  type MockedFunction,
  vi,
} from "vitest";
import { EventEmitter } from "./event-emitter.js";
import type { EventHandler } from "./types.js";

interface TestEvents {
  test: string;
  count: number;
  data: { id: number; value: string };
}

describe("EventEmitter", () => {
  let emitter: EventEmitter<TestEvents>;
  let mockCallback: MockedFunction<EventHandler>;

  beforeEach(() => {
    emitter = new EventEmitter<TestEvents>();
    mockCallback = vi.fn();
  });

  describe("on/off", () => {
    it("should register and handle events with correct types", () => {
      emitter.on("test", mockCallback);
      emitter.emit("test", "hello");
      expect(mockCallback).toHaveBeenCalledWith("hello");
    });

    it("should allow multiple handlers per event", () => {
      const mockCallback2 = vi.fn();
      emitter.on("test", mockCallback);
      emitter.on("test", mockCallback2);

      emitter.emit("test", "hello");

      expect(mockCallback).toHaveBeenCalledWith("hello");
      expect(mockCallback2).toHaveBeenCalledWith("hello");
    });

    it("should properly remove handlers", () => {
      emitter.on("test", mockCallback);
      emitter.off("test", mockCallback);
      emitter.emit("test", "hello");
      expect(mockCallback).not.toHaveBeenCalled();
    });

    it("should handle removal of non-existent handlers", () => {
      emitter.off("test", mockCallback);
      emitter.emit("test", "hello");
      expect(mockCallback).not.toHaveBeenCalled();
    });

    it("should maintain separate handlers for different events", () => {
      const testHandler = vi.fn();
      const countHandler = vi.fn();

      emitter.on("test", testHandler);
      emitter.on("count", countHandler);

      emitter.emit("test", "hello");
      expect(testHandler).toHaveBeenCalledWith("hello");
      expect(countHandler).not.toHaveBeenCalled();

      emitter.emit("count", 42);
      expect(countHandler).toHaveBeenCalledWith(42);
      expect(testHandler).toHaveBeenCalledTimes(1);
    });
  });

  describe("once", () => {
    it("should run only on the first matching emission", () => {
      const persistentHandler = vi.fn();
      emitter.once("test", mockCallback);
      expect(emitter.events).toContain("test");
      expect(emitter.subscriberCount.test).toBe(1);
      emitter.on("test", persistentHandler);
      emitter.on("count", vi.fn());

      emitter.emit("count", 42);
      expect(mockCallback).not.toHaveBeenCalled();

      emitter.emit("test", "first");
      expect(emitter.subscriberCount.test).toBe(1);
      emitter.emit("test", "second");

      expect(mockCallback).toHaveBeenCalledExactlyOnceWith("first");
      expect(persistentHandler.mock.calls).toEqual([["first"], ["second"]]);
    });

    it("should cancel a one-time handler using its cleanup function", () => {
      const cleanup = emitter.once("test", mockCallback);
      cleanup();

      emitter.emit("test", "hello");

      expect(mockCallback).not.toHaveBeenCalled();
      expect(emitter.subscriberCount.test).toBe(0);
    });

    it("should remove a one-time handler with off", () => {
      emitter.once("test", mockCallback);
      emitter.off("test", mockCallback);

      emitter.emit("test", "hello");

      expect(mockCallback).not.toHaveBeenCalled();
    });
  });

  describe("type safety", () => {
    it("should handle different event types correctly", () => {
      const stringHandler = vi.fn();
      const numberHandler = vi.fn();
      const dataHandler = vi.fn();

      emitter.on("test", stringHandler);
      emitter.on("count", numberHandler);
      emitter.on("data", dataHandler);

      emitter.emit("test", "string data");
      emitter.emit("count", 42);
      emitter.emit("data", { id: 1, value: "test" });

      expect(stringHandler).toHaveBeenCalledWith("string data");
      expect(numberHandler).toHaveBeenCalledWith(42);
      expect(dataHandler).toHaveBeenCalledWith({ id: 1, value: "test" });
    });
  });

  describe("cleanup", () => {
    it("should remove all handlers on destroy", () => {
      emitter.on("test", mockCallback);
      emitter.destroy();
      emitter.emit("test", "hello");
      expect(mockCallback).not.toHaveBeenCalled();
    });

    it("should clear event list on destroy", () => {
      emitter.on("test", mockCallback);
      emitter.destroy();
      expect(emitter.events).toEqual([]);
    });

    it("should handle operations after destroy gracefully", () => {
      emitter.destroy();

      // None of these should throw
      emitter.on("test", mockCallback);
      emitter.off("test", mockCallback);
      emitter.emit("test", "hello");

      expect(mockCallback).not.toHaveBeenCalled();
    });
  });

  describe("EventEmitter with arbitrary events", () => {
    let emitter: EventEmitter<TestEvents>;
    let mockCallback: MockedFunction<EventHandler>;

    beforeEach(() => {
      emitter = new EventEmitter();
      mockCallback = vi.fn();
    });

    it("should allow adding arbitrary events via on() on a new emitter", () => {
      // Register handlers for events not specified in constructor
      emitter.on("test", mockCallback);
      emitter.on("count", (data) => mockCallback(data));
      emitter.on("data", (data) => mockCallback(data));

      // Verify events were added
      expect(emitter.events).toContain("test");
      expect(emitter.events).toContain("count");
      expect(emitter.events).toContain("data");
      expect(emitter.events.length).toBe(3);

      // Verify the events work correctly
      emitter.emit("test", "hello");
      expect(mockCallback).toHaveBeenCalledWith("hello");

      emitter.emit("count", 42);
      expect(mockCallback).toHaveBeenCalledWith(42);

      const testData = { id: 1, value: "test" };
      emitter.emit("data", testData);
      expect(mockCallback).toHaveBeenCalledWith(testData);
    });

    it("should maintain type safety with arbitrary events", () => {
      // Register strongly-typed handlers
      const stringHandler = vi.fn();
      const numberHandler = vi.fn();
      const dataHandler = vi.fn();

      emitter.on("test", stringHandler);
      emitter.on("count", numberHandler);
      emitter.on("data", dataHandler);

      // Emit typed events
      emitter.emit("test", "string data");
      emitter.emit("count", 42);
      emitter.emit("data", { id: 1, value: "test" });

      // Verify type safety is maintained
      expect(stringHandler).toHaveBeenCalledWith("string data");
      expect(numberHandler).toHaveBeenCalledWith(42);
      expect(dataHandler).toHaveBeenCalledWith({ id: 1, value: "test" });
    });

    it("should allow removing handlers for arbitrary events", () => {
      // Register handler for arbitrary event
      emitter.on("test", mockCallback);

      // Verify it works
      emitter.emit("test", "hello");
      expect(mockCallback).toHaveBeenCalledWith("hello");

      // Remove handler
      emitter.off("test", mockCallback);

      // Verify it was removed
      mockCallback.mockClear();
      emitter.emit("test", "hello again");
      expect(mockCallback).not.toHaveBeenCalled();
    });

    it("should not affect existing events when adding new arbitrary events", () => {
      // Initialize with some events
      const initialEmitter = new EventEmitter<TestEvents>();
      const callback1 = vi.fn();
      const callback2 = vi.fn();

      // Register handler for initial event
      initialEmitter.on("test", callback1);

      // Register handler for arbitrary event
      // Use "count" instead of "foobar" since we're emitting a "count" event
      initialEmitter.on("count", callback2);

      // Verify both events work
      initialEmitter.emit("test", "hello");
      expect(callback1).toHaveBeenCalledWith("hello");

      initialEmitter.emit("count", 42);
      expect(callback2).toHaveBeenCalledWith(42);

      // Verify both events are in the event list
      expect(initialEmitter.events).toContain("test");
      expect(initialEmitter.events).toContain("count");
      expect(initialEmitter.events.length).toBe(2);
    });

    it("should properly clean up arbitrary events on destroy", () => {
      // Register handlers for arbitrary events
      emitter.on("test", mockCallback);
      emitter.on("count", mockCallback);

      // Verify events were added
      expect(emitter.events.length).toBe(2);

      // Destroy emitter
      emitter.destroy();

      // Verify events were cleaned up
      expect(emitter.events.length).toBe(0);

      // Verify handlers don't work anymore
      emitter.emit("test", "hello");
      emitter.emit("count", 42);
      expect(mockCallback).not.toHaveBeenCalled();
    });

    it("should allow re-adding events after destroy", () => {
      // Register handler for arbitrary event
      emitter.on("test", mockCallback);

      // Destroy emitter
      emitter.destroy();

      // Re-register handler
      emitter.on("test", mockCallback);

      // Verify event works
      emitter.emit("test", "hello");
      expect(mockCallback).toHaveBeenCalledWith("hello");

      // Verify event is in the event list
      expect(emitter.events).toContain("test");
      expect(emitter.events.length).toBe(1);
    });
  });

  describe("utility methods", () => {
    it("should return all registered events", () => {
      emitter.on("test", mockCallback);
      emitter.on("count", mockCallback);
      emitter.on("data", mockCallback);

      expect(emitter.events).toEqual(["test", "count", "data"]);
    });
  });
});
