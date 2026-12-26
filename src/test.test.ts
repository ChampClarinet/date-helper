import { describe, expect, it } from "bun:test";

import DateHelper from ".";

describe("datehelper", () => {
  it("should display correctly AD", () => {
    const dh = new DateHelper("2024-03-01T00:00:00");
    expect(dh.getADYear()).toEqual(2024);
    expect(dh.getDisplayDate()).toEqual("01 March 2024");
  });

  it("should display correctly BD", () => {
    const dh = new DateHelper("2024-03-01T00:00:00", { useBD: true });
    expect(dh.getBDYear()).toEqual(2567);
    expect(dh.getDisplayDate()).toEqual("01 March 2567");
  });

  it("should display correctly Thai", () => {
    const dh = new DateHelper("2024-03-01T00:00:00", {
      useBD: true,
      lang: "th",
    });
    expect(dh.getBDYear()).toEqual(2567);
    expect(dh.getDisplayDate()).toEqual("01 มีนาคม 2567");
  });
});

describe("getYesterday", () => {
  const inNewYork = (run: () => void) => {
    const previousTZ = process.env.TZ;
    const previousZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    try {
      process.env.TZ = "America/New_York";
      run();
    } finally {
      process.env.TZ = previousTZ ?? previousZone;
      if (previousTZ === undefined) delete process.env.TZ;
    }
  };

  it("returns the previous local date across the spring DST transition", () => {
    inNewYork(() => {
      const current = new DateHelper("2024-03-11T00:30:00");
      const yesterday = current.getYesterday();

      expect(yesterday.toDateTuple()).toEqual([2024, 3, 10]);
      expect(yesterday.toTimeObject()).toEqual({ hour: 0, minute: 30 });
      expect(current.toDateTuple()).toEqual([2024, 3, 11]);
    });
  });

  it("returns the previous local date across the autumn DST transition", () => {
    inNewYork(() => {
      const current = new DateHelper("2024-11-03T23:30:00");
      const yesterday = current.getYesterday();

      expect(yesterday.toDateTuple()).toEqual([2024, 11, 2]);
      expect(yesterday.toTimeObject()).toEqual({ hour: 23, minute: 30 });
    });
  });

  it("handles month and year boundaries", () => {
    const current = new DateHelper("2024-01-01T12:30:00");
    expect(current.getYesterday().toDateTuple()).toEqual([2023, 12, 31]);
  });
});
