/**
 * Maximum number of cached formatters, so many distinct locales (e.g. from
 * untrusted input) cannot grow memory without bound. The oldest entry is
 * evicted first.
 */
const MAX_CACHED_FORMATTERS = 64

/**
 * Exclusive upper bound of `|ms|`: `Temporal.Duration` rejects durations of
 * 2⁵³ seconds or more.
 */
const MAX_ABS_MS = 2 ** 53 * 1_000

const durationFormatters = new Map<string, Intl.DurationFormat>()

function getDurationFormatter(locale: string): Intl.DurationFormat {
    let formatter = durationFormatters.get(locale)
    if (formatter === undefined) {
        try {
            formatter = new Intl.DurationFormat(locale, {
                style: "narrow",
            })
        } catch (cause) {
            throw new RangeError(
                `millisecondsToString: invalid locale "${locale}"`,
                { cause },
            )
        }
        if (durationFormatters.size >= MAX_CACHED_FORMATTERS) {
            const oldest = durationFormatters.keys().next().value
            if (oldest !== undefined) {
                durationFormatters.delete(oldest)
            }
        }
        durationFormatters.set(locale, formatter)
    }

    return formatter
}

/**
 * Converts a duration in milliseconds to a human-readable string such as
 * `"1d 4h 32m 10s 250ms"`.
 *
 * Milliseconds are shown as their own integer component; fractional inputs
 * are rounded to the nearest millisecond. Any zero-valued components are
 * omitted from the formatted output, so a zero-millisecond input produces an
 * empty string. Negative durations are formatted from their magnitude and
 * prefixed with `"-"` (e.g. `-90_000` → `"-1m 30s"`).
 *
 * @param ms - Duration in milliseconds. Must be a finite number whose
 *   magnitude is below 2⁵³ seconds (`2 ** 53 * 1000` ms, about 285 million
 *   years), the longest duration `Temporal.Duration` supports.
 * @param locale - BCP 47 locale tag passed to `Intl.DurationFormat`. Defaults
 *   to `"en"`.
 * @returns A formatted duration string.
 * @throws {RangeError} If `ms` is not finite (`NaN`, `Infinity`, `-Infinity`)
 *   or out of that range, or `locale` is not a valid BCP 47 language tag.
 *
 * @example
 * ```ts
 * millisecondsToString(3_661_000)       // "1h 1m 1s"
 * millisecondsToString(90_000)          // "1m 30s"
 * millisecondsToString(5_250)           // "5s 250ms"
 * millisecondsToString(499)             // "499ms"
 * millisecondsToString(-90_000)         // "-1m 30s"
 * millisecondsToString(90_061_000, "es") // "1d 1h 1min 1s"
 * ```
 */
export function millisecondsToString(ms: number, locale = "en"): string {
    if (!Number.isFinite(ms) || Math.abs(ms) >= MAX_ABS_MS) {
        throw new RangeError(
            `millisecondsToString: "ms" must be a finite number whose magnitude is below 2^53 seconds (${MAX_ABS_MS} ms), received ${ms}`,
        )
    }

    // Balances the milliseconds into days (of 24 hours) down to milliseconds.
    // `Intl.DurationFormat` puts the sign of a negative duration in front.
    const duration = Temporal.Duration.from({
        milliseconds: Math.round(ms),
    }).round({ largestUnit: "days" })
    return getDurationFormatter(locale).format(duration)
}
