// The clock of the test suite. Import this file first in every test file.
//
// The fixtures are written for the academic year 2026-27 (PRs dated Oct / Nov 2026, "batch 2025 is 2nd year", the
// default date range of every public endpoint). On the real clock they stop matching on 1 July 2027, and tests that
// mix hand-made job dates with `new Date()` already broke once (20 Nov 2026). So `new Date()` and `Date.now()` start
// at a fixed instant and run on at normal speed from there; timers and durations are untouched.
//
//   TEST_NOW=2027-07-01T00:30:00+05:30 npm test    run "as of" another moment (fixture-bound tests then fail by design)
//   TEST_REAL_CLOCK=1 npm test                     use the real clock
//
// Processes started by a test (scripts/*.js) and the mongod are not affected.
const START = process.env.TEST_NOW || '2026-12-01T12:00:00+05:30';

if (!process.env.TEST_REAL_CLOCK && !globalThis.Date.isTestClock) {
  const Real = globalThis.Date;
  const start = Real.parse(START);
  if (Number.isNaN(start)) throw new Error(`TEST_NOW is not a date: ${START}`);
  const offset = start - Real.now();
  class TestDate extends Real {
    constructor(...args) {
      if (args.length === 0) super(Real.now() + offset);
      else super(...args);
    }

    static now() { return Real.now() + offset; }

    // dates read from MongoDB are made by the driver with the real constructor: they are Dates all the same
    static [Symbol.hasInstance](value) { return Real.prototype.isPrototypeOf(value); }
  }
  TestDate.isTestClock = true;
  globalThis.Date = TestDate;
}
