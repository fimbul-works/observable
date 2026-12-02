import { describe, expect, it, vi } from "vitest";
import { ObservableValue } from "./value.js";

describe("ObservableValue", () => {
  describe("constructor", () => {
    it("should initialize with the provided value", () => {
      const observable = new ObservableValue(42);
      expect(observable.get()).toBe(42);
    });

    it("should handle different types of values", () => {
      const numberObs = new ObservableValue(123);
      const stringObs = new ObservableValue("test");
      const boolObs = new ObservableValue(true);
      const objObs = new ObservableValue({ foo: "bar" });
      const arrayObs = new ObservableValue([1, 2, 3]);

      expect(numberObs.get()).toBe(123);
      expect(stringObs.get()).toBe("test");
      expect(boolObs.get()).toBe(true);
      expect(objObs.get()).toEqual({ foo: "bar" });
      expect(arrayObs.get()).toEqual([1, 2, 3]);
    });

    it("should handle null and undefined", () => {
      const nullObs = new ObservableValue(null);
      const undefinedObs = new ObservableValue(undefined);

      expect(nullObs.get()).toBeNull();
      expect(undefinedObs.get()).toBeUndefined();
    });
  });

  describe("get/set", () => {
    it("should return the current value", () => {
      const observable = new ObservableValue("test");
      expect(observable.get()).toBe("test");
    });

    it("should update and return the latest value", () => {
      const observable = new ObservableValue("initial");
      observable.set("updated");
      expect(observable.get()).toBe("updated");
    });

    it("should not notify observers when setting the same value", () => {
      const observable = new ObservableValue("test");
      const handler = vi.fn();

      observable.onChange(handler);
      observable.set("test");

      expect(handler).not.toHaveBeenCalled();
    });

    it("should handle Object.is edge cases", () => {
      const observable = new ObservableValue(0);
      const handler = vi.fn();
      observable.onChange(handler);

      // -0 and +0 are different in Object.is
      observable.set(-0);
      expect(handler).toHaveBeenCalledTimes(1);

      // NaN is equal to itself in Object.is
      const nanObservable = new ObservableValue(Number.NaN);
      const nanHandler = vi.fn();
      nanObservable.onChange(nanHandler);
      nanObservable.set(Number.NaN);
      expect(nanHandler).not.toHaveBeenCalled();
    });
  });

  describe("set with a transform", () => {
    it("should update value using transform function", () => {
      const observable = new ObservableValue(5);
      observable.set((val) => val * 2);
      expect(observable.get()).toBe(10);
    });

    it("should notify observers only once", () => {
      const observable = new ObservableValue(1);
      const handler = vi.fn();
      observable.onChange(handler);

      observable.set((val) => val + 1);

      expect(handler).toHaveBeenCalledTimes(1);
      expect(handler).toHaveBeenCalledWith(2);
    });

    it("should not notify if transform returns same value", () => {
      const observable = new ObservableValue(42);
      const handler = vi.fn();
      observable.onChange(handler);

      observable.set((val) => val);

      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe("subscribe", () => {
    it("should immediately call subscriber with current value", () => {
      const observable = new ObservableValue("initial");
      const handler = vi.fn();

      observable.subscribe(handler);
      expect(handler).toHaveBeenCalledWith("initial");
    });

    it("should notify subscriber of subsequent changes", () => {
      const observable = new ObservableValue("initial");
      const handler = vi.fn();

      observable.subscribe(handler);
      observable.set("updated");

      expect(handler).toHaveBeenCalledTimes(2);
      expect(handler).toHaveBeenNthCalledWith(1, "initial");
      expect(handler).toHaveBeenNthCalledWith(2, "updated");
    });

    it("should return working unsubscribe function", () => {
      const observable = new ObservableValue("test");
      const handler = vi.fn();

      const unsubscribe = observable.subscribe(handler);
      expect(handler).toHaveBeenCalledWith("test");

      unsubscribe();
      observable.set("updated");
      expect(handler).toHaveBeenCalledTimes(1);
    });
  });

  describe("map", () => {
    it("should create derived observable with transformed values", () => {
      const observable = new ObservableValue(5);
      const derived = observable.map((x) => x * 2);

      expect(derived.get()).toBe(10);

      observable.set(10);
      expect(derived.get()).toBe(20);
    });

    it("should handle type transformations", () => {
      const observable = new ObservableValue(42);
      const derived = observable.map((x) => x.toString());

      expect(derived.get()).toBe("42");

      observable.set(100);
      expect(derived.get()).toBe("100");
    });

    it("should propagate updates to multiple derived observables", () => {
      const observable = new ObservableValue(1);
      const doubled = observable.map((x) => x * 2);
      const squared = observable.map((x) => x * x);
      const doubledHandler = vi.fn();
      const squaredHandler = vi.fn();

      doubled.onChange(doubledHandler);
      squared.onChange(squaredHandler);

      observable.set(3);

      expect(doubled.get()).toBe(6);
      expect(squared.get()).toBe(9);
      expect(doubledHandler).toHaveBeenCalledWith(6);
      expect(squaredHandler).toHaveBeenCalledWith(9);
    });
  });

  describe("observer management", () => {
    it("should report correct observer count", () => {
      const observable = new ObservableValue("test");
      expect(observable.subscriberCount).toBe(0);

      const unsub1 = observable.onChange(() => {});
      expect(observable.subscriberCount).toBe(1);

      const unsub2 = observable.onChange(() => {});
      expect(observable.subscriberCount).toBe(2);

      unsub1();
      expect(observable.subscriberCount).toBe(1);

      unsub2();
      expect(observable.subscriberCount).toBe(0);
    });
  });
});
