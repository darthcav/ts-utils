import assert from "node:assert/strict"
import { suite, test } from "node:test"
import { millisecondsToString } from "../core/millisecondsToString.ts"

await suite("millisecondsToString", () => {
    test("seconds only", () => {
        assert.equal(millisecondsToString(5_000), "5s")
    })

    test("zero milliseconds", () => {
        assert.equal(millisecondsToString(0), "")
    })

    test("milliseconds are shown as their own integer component", () => {
        assert.equal(millisecondsToString(499), "499ms")
        assert.equal(millisecondsToString(1_500), "1s 500ms")
        assert.equal(millisecondsToString(5_250), "5s 250ms")
        assert.equal(millisecondsToString(90_075), "1m 30s 75ms")
    })

    test("fractional inputs are rounded to the nearest millisecond", () => {
        assert.equal(millisecondsToString(499.4), "499ms")
        assert.equal(millisecondsToString(499.5), "500ms")
        assert.equal(millisecondsToString(0.4), "")
    })

    test("minutes and seconds", () => {
        assert.equal(millisecondsToString(90_000), "1m 30s")
    })

    test("hours, minutes, and seconds", () => {
        assert.equal(millisecondsToString(3_661_000), "1h 1m 1s")
    })

    test("days, hours, minutes, and seconds", () => {
        assert.equal(millisecondsToString(90_061_000), "1d 1h 1m 1s")
    })

    test("zero-valued components are omitted", () => {
        assert.equal(millisecondsToString(3_600_000), "1h")
        assert.equal(millisecondsToString(86_400_000), "1d")
    })

    // The localized strings come from the ICU data bundled with Node.js. If these
    // fail after a Node.js upgrade, check the ICU release notes before the code
    // and update the expected strings when only the locale data changed.
    test("uses the provided German locale", () => {
        assert.equal(
            millisecondsToString(90_061_000, "de"),
            "1 T, 1h, 1 Min. und 1 Sek.",
        )
    })

    test("uses the provided Spanish locale", () => {
        assert.equal(millisecondsToString(90_061_000, "es"), "1d 1h 1min 1s")
    })

    test("formats negative durations from their magnitude with a leading minus", () => {
        assert.equal(millisecondsToString(-1_000), "-1s")
        assert.equal(millisecondsToString(-90_000), "-1m 30s")
        assert.equal(millisecondsToString(-3_661_000), "-1h 1m 1s")
        assert.equal(millisecondsToString(-90_061_000), "-1d 1h 1m 1s")
        assert.equal(millisecondsToString(-499), "-499ms")
    })

    test("negative fractional values that round to zero produce an empty string (no stray minus)", () => {
        assert.equal(millisecondsToString(-0.4), "")
    })

    test("throws a RangeError on non-finite input", () => {
        assert.throws(() => millisecondsToString(Number.NaN), RangeError)
        assert.throws(
            () => millisecondsToString(Number.POSITIVE_INFINITY),
            RangeError,
        )
        assert.throws(
            () => millisecondsToString(Number.NEGATIVE_INFINITY),
            RangeError,
        )
    })

    test("accepts magnitudes up to just below 2^53 seconds", () => {
        // The largest double below 2^53 * 1000 (doubles are 1024 apart there).
        const max = 2 ** 53 * 1_000 - 1_024
        assert.equal(
            millisecondsToString(max),
            "104,249,991,374d 7h 36m 30s 976ms",
        )
        assert.equal(
            millisecondsToString(-max),
            "-104,249,991,374d 7h 36m 30s 976ms",
        )
    })

    test("throws a library RangeError at and beyond 2^53 seconds", () => {
        const expected = {
            name: "RangeError",
            message:
                /^millisecondsToString: "ms" must be a finite number whose magnitude is below 2\^53 seconds/,
        }
        for (const ms of [
            2 ** 53 * 1_000,
            -(2 ** 53 * 1_000),
            2 ** 63,
            1e300,
        ]) {
            assert.throws(() => millisecondsToString(ms), expected)
        }
    })

    test("throws a RangeError on an invalid locale", () => {
        assert.throws(() => millisecondsToString(5_000, "en_US"), RangeError)
        assert.throws(() => millisecondsToString(5_000, "!!"), RangeError)
    })

    test("evicts the oldest formatters beyond the cache limit and still formats them", () => {
        // Private-use tags are distinct cache keys that all format as English.
        for (let i = 1; i <= 100; i++) {
            assert.equal(millisecondsToString(5_000, `en-x-${i}`), "5s")
        }
        // "en-x-1" was evicted long ago; requesting it again builds a new formatter.
        assert.equal(millisecondsToString(5_000, "en-x-1"), "5s")
    })
})
