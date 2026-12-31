Changelog
=========

## Unreleased

#### :boom: Breaking Change
* `core`
    * [#836](https://github.com/js-joda/js-joda/pull/836) Converting `Month`, `DayOfWeek`, `MonthDay` or any `ZoneId` (`ZoneOffset`, `ZoneRegion`, `ZoneId.systemDefault()`) to a number throws a `TypeError`, as it already does for `LocalDate`, `Duration` and others; fix of [#833](https://github.com/js-joda/js-joda/issues/833) ([@MatrixNeoKozak](https://github.com/MatrixNeoKozak))
        **Breaking:** `<`, `>`, `<=`, `>=`, `-`, unary `+` and `Number(x)` now throw for these types. Before, they compared the `toString()` results, e.g. `Month.DECEMBER < Month.FEBRUARY` was `true`. Use `.equals()`, `.compareTo()`, `.isBefore()` and `.isAfter()`, `.value()` for enum-like types such as `Month`, or `.totalSeconds()` for a `ZoneOffset`. Conversion to a string, including `+` and `==` with a string, is unchanged.
        `Quarter`, `DayOfMonth` and `DayOfYear` of `@js-joda/extra` and the region zones of `@js-joda/timezone` are covered too, but only together with this `core` release; their peer dependency range is unchanged.
        A method that expects a number throws a `TypeError` instead of a `DateTimeException` or `ArithmeticException` when it gets one of these instances, e.g. `Month.of(Month.MARCH)` or `LocalDate.of(2020, 1, DayOfMonth.of(5))`. The error message for `Temporal` types now names `TemporalAccessor`, and the one for `TemporalAmount` no longer suggests `.isBefore()`.
        TypeScript reports arithmetic such as `a - b` and comparisons with numbers or unrelated types at compile time, but not `<` or `>` between two values of the same class, `+x` or `Number(x)`.

#### :bug: Bug Fix, Breaking Change
* `core`
    * [#870](https://github.com/js-joda/js-joda/pull/870) Strict parsing reads offset seconds only where the offset pattern allows them, as in java.time. This fixes round trips such as `uuuu-MM-dd'T'HH:mmXXss`: `2024-02-29T12:00+053007` could be printed but not parsed ([@Boulea7](https://github.com/Boulea7))
        **Breaking:** patterns without seconds (`+HH` to `+HH:MM`, e.g. the pattern letters `Z`, `XX` and `xxxx`) no longer accept offset seconds in strict mode, so `+053045` with `Z` now throws. `+HHMMSS` and `+HH:MM:SS` now require the seconds. Use `parseLenient()` to keep the old behaviour. This deliberately differs from ThreeTen-Backport, which still has the old behaviour.
    * [#864](https://github.com/js-joda/js-joda/pull/864) `DateTimeFormatter.ISO_ZONED_DATE_TIME` no longer prints an offset zone a second time in brackets, as in ThreeTen-Backport, java.time and `ZonedDateTime.toString()`. Adds `DateTimeFormatterBuilder.appendZoneRegionId()`, ported from ThreeTen-Backport ([@bardrop](https://github.com/bardrop))
        **Breaking:** a `ZonedDateTime` with an offset zone prints `2018-04-28T12:34:00+02:00` instead of `2018-04-28T12:34:00+02:00[+02:00]`, and `…Z` instead of `…Z[Z]`. Region zones keep the brackets (`…Z[UTC]`), and the old form still parses.
    * [#855](https://github.com/js-joda/js-joda/pull/855) `DateTimeFormatter.ISO_ORDINAL_DATE` prints the day-of-year with three digits, as ISO 8601, ThreeTen-Backport and java.time require ([@bardrop](https://github.com/bardrop))
        **Breaking:** prints `2018-001` instead of `2018-1`. Parsing still accepts `2018-1`, `2018-40` and `2018-001`.
    * [#859](https://github.com/js-joda/js-joda/pull/859) `ISO_ORDINAL_DATE`, `ISO_WEEK_DATE` and `BASIC_ISO_DATE` accept an optional offset, as in ThreeTen-Backport, e.g. `LocalDate.parse('2018-001Z', DateTimeFormatter.ISO_ORDINAL_DATE)`. `ISO_ORDINAL_DATE` and `BASIC_ISO_DATE` now parse case-insensitively ([@bardrop](https://github.com/bardrop))
        **Breaking:** values that carry an offset now print it, e.g. a `ZonedDateTime` at `+02:00` prints `20180428+0200` instead of `20180428` with `BASIC_ISO_DATE`. Output for `LocalDate` is unchanged.
    * [#881](https://github.com/js-joda/js-joda/pull/881) `DateTimeFormatter.ISO_DATE_TIME` prints and parses the region zone of a `ZonedDateTime`, as documented and as in ThreeTen-Backport and java.time, so a round trip no longer loses the zone ([@mislam09](https://github.com/mislam09))
        **Breaking:** a `ZonedDateTime` with a region zone prints `2018-04-28T12:34:00+02:00[Europe/Berlin]` instead of `2018-04-28T12:34:00+02:00`, and text with a `[zone]` section now parses instead of throwing (`unparsed text found at index 25`). Offset zones, `OffsetDateTime` and `LocalDateTime` are unchanged, and `ISO_OFFSET_DATE_TIME` still omits the zone.

#### :bug: Bug Fix
* `core`
    * [#851](https://github.com/js-joda/js-joda/pull/851) Parse patterns with a fixed-width fraction and no separators, such as `uuuuMMddHHmmssSSS`, as java.time does since JDK 9. They threw `number text exceeds length` before ([@bardrop](https://github.com/bardrop))
    * [#867](https://github.com/js-joda/js-joda/pull/867) A reduced year (`appendValueReduced(YEAR, 2, 4, …)`, or `uu` with `parseLenient()`) leaves the digits of the fields that follow it, so `240229` and `20240229` both parse with `MMdd` ([@Darssal](https://github.com/Darssal))
    * [#860](https://github.com/js-joda/js-joda/pull/860) Strict parsing enforces the minimum fraction width before an offset: `HH:mm:ss.SSSXXX` no longer accepts `12:00:00.12Z` ([@anlonely](https://github.com/anlonely))
    * [#871](https://github.com/js-joda/js-joda/pull/871) A formatter built with `appendInstant(0)` can parse its own output. Strict parsing accepts whole seconds only, and lenient parsing accepts zero to nine fractional digits, as documented. Before, any parse threw `Maximum width must be from 1 to 9`; ThreeTen-Backport and java.time have the same bug ([@Boulea7](https://github.com/Boulea7))
    * [#848](https://github.com/js-joda/js-joda/pull/848) Unescape every `''` in quoted pattern text, not only the first, e.g. `'it''s o''clock'` ([@chinmayajha](https://github.com/chinmayajha))
    * [#847](https://github.com/js-joda/js-joda/pull/847) Adding `IsoFields.QUARTER_YEARS` gave wrong results for 256 or more quarters, e.g. `LocalDate.of(2000, 1, 1).plus(256, IsoFields.QUARTER_YEARS)` returned `2001-01-01` instead of `2064-01-01` (JDK-8033662) ([@simpleqt](https://github.com/simpleqt))
    * [#862](https://github.com/js-joda/js-joda/pull/862) Adding 256 or more `ChronoUnit.HALF_DAYS` to a `LocalDateTime` gave a wrong date, e.g. `2024-01-01T18:30` plus 256 half-days returned January 2 instead of May 8 ([@malawadd](https://github.com/malawadd))
    * [#869](https://github.com/js-joda/js-joda/pull/869) `Instant.until(…, ChronoUnit.MILLIS)` truncates toward zero and no longer overflows for instants far from 1970, as in java.time (JDK-8273369, JDK-8307466). Before, the result could be one millisecond too far from zero, e.g. `2` instead of `1` for a gap of 1.5 ms ([@bardrop](https://github.com/bardrop))
    * [#863](https://github.com/js-joda/js-joda/pull/863) `Instant.until(…, ChronoUnit.NANOS)` no longer throws when the result is a safe integer but the intermediate value is not ([@ChinesePrince07](https://github.com/ChinesePrince07))
    * [#865](https://github.com/js-joda/js-joda/pull/865) `Duration.toMillis()` and `toNanos()` no longer throw for negative durations close to `Number.MIN_SAFE_INTEGER`, e.g. `Duration.ofNanos(Number.MIN_SAFE_INTEGER).toNanos()`. Negative fractions still round down, as in ThreeTen-Backport ([@lkjsxc](https://github.com/lkjsxc))
    * [#872](https://github.com/js-joda/js-joda/pull/872) `Instant.toEpochMilli()` throws an `ArithmeticException` instead of returning an unsafe integer when adding the fraction crosses `Number.MAX_SAFE_INTEGER`. Before, two instants a millisecond apart could return the same value ([@ssyunuss](https://github.com/ssyunuss))
    * [#868](https://github.com/js-joda/js-joda/pull/868) `LocalTime.adjustInto()` threw for every temporal; it now sets the time, like `temporal.with(time)` ([@TheeCoderAhmed](https://github.com/TheeCoderAhmed))
    * [#856](https://github.com/js-joda/js-joda/pull/856) `Year.range(ChronoField.YEAR_OF_ERA)` returns the range for the year's era, `1 - 999999` or `1 - 1000000`, as `YearMonth` and `LocalDate` already did ([@kevincommits](https://github.com/kevincommits))
    * [#861](https://github.com/js-joda/js-joda/pull/861) `Duration.negated()`, `Duration.abs()` and `Period.negated()` no longer throw for `Number.MIN_SAFE_INTEGER`, e.g. `Duration.ofSeconds(Number.MIN_SAFE_INTEGER).negated()`. The result is `Number.MAX_SAFE_INTEGER`, which is a safe integer ([@wissaaamm](https://github.com/wissaaamm))
    * [#873](https://github.com/js-joda/js-joda/pull/873) Parse errors in a padded field (`padNext()`) report the right index. Before, the text in front of the field was counted twice, e.g. index 17 instead of 9 for `2024-02- 1x`; ThreeTen-Backport and java.time have the same bug ([@imshah-id](https://github.com/imshah-id))
    * [#876](https://github.com/js-joda/js-joda/pull/876) `Duration.multipliedBy()` no longer throws `ArithmeticException` when an intermediate product exceeds `Number.MAX_SAFE_INTEGER` but the result fits, as in ThreeTen-Backport and java.time; `Duration.ofMillis(500).multipliedBy(20000000)` now returns `PT2777H46M40S` instead of throwing ([@JonathaCosta10](https://github.com/JonathaCosta10))
    * [#877](https://github.com/js-joda/js-joda/pull/877) `YearMonth.toString()` prints a year above 9999 without a leading `+`, as in ThreeTen-Backport and java.time; `YearMonth.of(10000, 2).toString()` is `10000-02` instead of `+10000-02`. Parsing is unchanged and still requires the sign ([@JonathaCosta10](https://github.com/JonathaCosta10))
* `extra`
    * [#849](https://github.com/js-joda/js-joda/pull/849) `Interval.isBefore()` and `LocalDateRange.isBefore()` return `false` for the end point of a range with an unbounded end, e.g. `Interval.of(Instant.EPOCH, Instant.MAX).isBefore(Instant.MAX)`, as in ThreeTen-Extra ([@chinmayajha](https://github.com/chinmayajha))
    * [#878](https://github.com/js-joda/js-joda/pull/878) `OffsetDate.until()` counts only whole units when the two offsets differ, following ThreeTen-Extra#433; `OffsetDate.parse('2000-01-01Z').until(OffsetDate.parse('2000-01-02+05:00'), ChronoUnit.DAYS)` is `0` instead of `1` ([@imeerkhurram](https://github.com/imeerkhurram))
    * [#882](https://github.com/js-joda/js-joda/pull/882) `Interval.parse()` accepts start points with a region zone, whose ID contains a slash, e.g. `Interval.parse('2024-01-01T12:00+01:00[Europe/Paris]/PT1H')` with `@js-joda/timezone`. Before, it split the text at the slash inside the brackets and threw a `DateTimeParseException` ([@Chorispora](https://github.com/Chorispora))
* `locale`
    * [#883](https://github.com/js-joda/js-joda/pull/883) The last days of December that belong to week 1 of the next year are no longer counted as week 53 for locales such as `en-NZ`, `en-AE` or `Locale.ENGLISH`, as in ThreeTen-Backport and java.time; `2024-12-30` with the pattern `YYYY-'W'ww-e` and `en-NZ` prints `2025-W01-1` instead of `2024-W53-1`. `WeekFields.of(locale).minimalDaysInFirstWeek()` now returns a number instead of a string ([@karthikodes](https://github.com/karthikodes))

#### :house: Dependency update
* Other
    * Bump dev dependencies cross-spawn to 7.1.2 ([#857](https://github.com/js-joda/js-joda/pull/857)) and terser to 5.51.4 ([#858](https://github.com/js-joda/js-joda/pull/858)); in the examples package lodash to 4.18.1 ([#850](https://github.com/js-joda/js-joda/pull/850)), esbuild to 0.28.1 ([#853](https://github.com/js-joda/js-joda/pull/853)) and moment to 2.31.0 ([#852](https://github.com/js-joda/js-joda/pull/852))

## 2026-10-31

### Versions

- @js-joda/core@6.3.2
- @js-joda/extra@0.13.3
- @js-joda/locale@6.0.2
- @js-joda/timezone@3.2.1

#### :rocket: Enhancement
* Other
    * Migrate from Lerna to native npm workspaces: workspaces are declared in the root `package.json`, `npm ci` now links all packages, and the per-package install steps and stale sub-package lockfiles are dropped
    * CI: replace the removed lerna `clean`/`link`/`bootstrap` commands with npm installs, include lint in `test-ci` for all packages, simplify the tzdb-builder step (deps come from the root workspace install), run the examples package dist-integration tests in CI, and check for new tzdb releases every day

#### :bug: Bug Fix
* `core`
    * [#838](https://github.com/js-joda/js-joda/pull/838) `Period.parse()` and `Duration.parse()` now require the whole text to match, as in java.time and ThreeTen-Backport; surrounding text is no longer silently ignored, e.g. `Duration.parse('PT1S PT2S')` returned `PT1S` and `Period.parse('xP1D')` returned `P1D`. `Period.parse()` is now case-insensitive, so `Period.parse('p1y2m')` works ([@wleeaf](https://github.com/wleeaf))
* `extra`
    * [#839](https://github.com/js-joda/js-joda/pull/839) `YearQuarter.plusQuarters()` floors the year for negative years, e.g. `YearQuarter.of(-1, Q1).plusQuarters(-1)` returned year `-1` instead of `-2` ([@wleeaf](https://github.com/wleeaf))
* `locale`
    * [#840](https://github.com/js-joda/js-joda/pull/840) Print the narrow stand-alone text styles `LLLLL` and `ccccc` (e.g. `A` for August, `S` for Sunday) instead of the numeric value, as in ThreeTen-Backport and java.time ([@wleeaf](https://github.com/wleeaf))

#### :house: Dependency update
* Other
    * Upgrade dev dependencies: mocha to v12, nyc to v18, lerna to v10; apply `npm audit` fixes
    * Remove unused dev dependencies (`coveralls`, deprecated `eslint-config-js-joda`); run esdoc via `npx` instead of a devDependency; allowlist install scripts for npm 11 (`allowScripts`); pin eslint 8 in `tzdb-builder`

## 2026-10-30 (@js-joda/timezone@3.2.0)

### Versions

- @js-joda/timezone@3.2.0

#### :rocket: Enhancement
* `timezone`
    * [#842](https://github.com/js-joda/js-joda/pull/842) update tzdb to version 2026f ([@pithu](https://github.com/pithu))

## 2026-10-30

### Versions

- @js-joda/core@6.3.1
- @js-joda/timezone@3.1.1
- @js-joda/locale@6.0.0
- @js-joda/locale_* prebuilt locale packages (@6.0.0)

#### :boom: Breaking Change
* `locale`
    * [#830](https://github.com/js-joda/js-joda/pull/830) Print the standard or daylight saving name of a time-zone with the `z` and `zzzz` patterns, as in java.time; port of [ThreeTen/threetenbp@456f648](https://github.com/ThreeTen/threetenbp/commit/456f648b4) ([@pithu](https://github.com/pithu))
        This changes the output of existing patterns, e.g. `Europe/Berlin` in January prints `Central European Standard Time` instead of `Central European Time`, and `America/New_York` prints `EST` instead of `ET`.
        The name is taken from the metazone in use at the printed instant, so a historic date names the offset of that time, e.g. `America/Indiana/Knox` in January 2000 prints `Eastern Standard Time`.
        The `@js-joda/timezone` peer dependency is raised to `^3.1.0`, which provides `isDaylightSavings()`. If the value has no instant, or the zone rules don't support `isDaylightSavings()` (e.g. tz data without standard offsets), the generic name is printed as before. A daylight saving name no longer falls back to the standard name of the metazone, which denotes a different offset (e.g. `GMT` for `Europe/London` in summer with `Locale.ENGLISH` and `z`); the zone id is printed instead.

#### :bug: Bug Fix
* `locale`
    * [#830](https://github.com/js-joda/js-joda/pull/830) Parse fixed offsets with the `z` and `zzzz` patterns, e.g. `+01:00`, `Z`, `UT`, `UTC-01:00` or `GMT+02:00`, as in java.time; port of [ThreeTen/threetenbp@f0f09a6](https://github.com/ThreeTen/threetenbp/commit/f0f09a6fb) ([@pithu](https://github.com/pithu))
* `core`
    * [#832](https://github.com/js-joda/js-joda/pull/832) `Duration.dividedBy()` divides exactly by any integer divisor up to `MAX_SAFE_INTEGER`. Before, the nanoseconds of the result could be one too small for divisors above about 10 million, e.g. `Duration.ofSeconds(763622282629, 560982485).dividedBy(792426085705)` ([@pithu](https://github.com/pithu))
    * [#832](https://github.com/js-joda/js-joda/pull/832) The zone rules of `ZoneId.systemDefault()` threw an `ArithmeticException` for `Instant.MIN` and `Instant.MAX`, and returned an invalid offset for instants outside the range of a JavaScript `Date` (±8.64e15 ms); they now return the offset at the end of that range ([@pithu](https://github.com/pithu))
    * [#830](https://github.com/js-joda/js-joda/pull/830) `LocalDate.ofEpochDay()` checks the epoch day against `ChronoField.EPOCH_DAY` and throws a `DateTimeException` naming that field for an epoch day out of range, instead of a misleading year error or an int overflow. `NaN` now throws a `DateTimeException` as well, instead of an `ArithmeticException`; port of [ThreeTen/threetenbp@006216f](https://github.com/ThreeTen/threetenbp/commit/006216f27) ([@pithu](https://github.com/pithu))
    * [#831](https://github.com/js-joda/js-joda/pull/831) Parsed fields are stored by field instead of by field name, so the week fields of `@js-joda/locale` are no longer mistaken for `ChronoField.DAY_OF_WEEK` and the `IsoFields` with the same names ([@pithu](https://github.com/pithu), [@youdie006](https://github.com/youdie006))
        With locales whose weeks differ from ISO weeks, such as `Locale.US`: `YYYY-'W'ww-e` parsed to a wrong date without error since 6.2.0, e.g. `2020-W02-1` to `2020-01-06` instead of `2020-01-05`; and `e`/`c` together with a date threw a `DateTimeParseException`. Fields that are not `ChronoField`s are now resolved by their own `resolve()`, as in java.time, which also resolves the week fields of `@js-joda/locale`. The date and time are merged again after these fields are resolved, so `yyyy-MM-W-e` with `Locale.US` now parses instead of failing.
        Fields left over after resolving are cross checked against the result, including the `IsoFields` and the locale week fields, so text with a conflicting value now throws, e.g. `2020-Q3-02-01` with `uuuu-'Q'Q-MM-dd`, as in java.time. Likewise, a parsed date that differs from the date of the parsed instant-seconds, and a locale day-of-week (`e`/`c`) that differs from a parsed `E`, now throw instead of silently replacing the other value. Supersedes [#816](https://github.com/js-joda/js-joda/pull/816).
* `timezone`
    * [#832](https://github.com/js-joda/js-joda/pull/832) Offsets with seconds were one second off in some zones, e.g. the local mean time of `Europe/Vienna` before 1893 was `+01:05:20` instead of `+01:05:21`; affected are the offsets before 1915 of 9 zones ([@pithu](https://github.com/pithu))
    * [#832](https://github.com/js-joda/js-joda/pull/832) `ZoneRules` `offset()`, `standardOffset()`, `daylightSavings()`, `isDaylightSavings()`, `nextTransition()` and `previousTransition()` threw an `ArithmeticException` for instants beyond about ±285,000 years such as `Instant.MIN` and `Instant.MAX`; they now return the offsets before the first and after the last transition, `nextTransition(Instant.MAX)` and `previousTransition(Instant.MIN)` return `null`, as in java.time ([@pithu](https://github.com/pithu))
    * [#830](https://github.com/js-joda/js-joda/pull/830) Add a test that parses `ZonedDateTime.toString()` back for every available zone; port of [ThreeTen/threetenbp@5e9389c](https://github.com/ThreeTen/threetenbp/commit/5e9389cc8) ([@pithu](https://github.com/pithu))

## 2026-10-07

### Versions

- @js-joda/core@6.3.0
- @js-joda/timezone@3.1.0
- @js-joda/extra@0.13.2
- @js-joda/locale@5.3.2
- @js-joda/locale_* prebuilt locale packages (@5.3.2)

#### :rocket: Enhancement
* `core`
    * [#827](https://github.com/js-joda/js-joda/pull/827) Add `Duration.toDaysPart()` and `Duration.toNanosPart()`, port of [ThreeTen/threetenbp#137](https://github.com/ThreeTen/threetenbp/pull/137) ([@pithu](https://github.com/pithu))
* `timezone`
    * [#825](https://github.com/js-joda/js-joda/pull/825) Implement `ZoneRules.standardOffset()`, `daylightSavings()`, `isDaylightSavings()`, `nextTransition()` and `previousTransition()` with the same results as java.time; `transitions()` and `transitionRules()` remain unsupported ([@pithu](https://github.com/pithu))
        The packed data carries the standard offset per period type as a new 8th field (backward compatible: the offsets are unchanged and older readers ignore the field), taken from the STDOFF column of the tzdb Zone lines; unpacked zones get a `stdOffsets` array. With tz data without standard offsets, for example the versioned files `data/packed/2026d.json` and older, the three daylight saving methods throw. The internal classes `MomentZoneRules` and `MomentZoneRulesProvider` are renamed to `TzdbZoneRules` and `TzdbZoneRulesProvider`; they are not exported.

#### :bug: Bug Fix
* `core`
    * [#826](https://github.com/js-joda/js-joda/pull/826) Fix `Instant.toEpochMilli()` overflowing for epoch millis close to `Number.MIN_SAFE_INTEGER`, port of [ThreeTen/threetenbp#51](https://github.com/ThreeTen/threetenbp/pull/51) ([@pithu](https://github.com/pithu))
    * [#828](https://github.com/js-joda/js-joda/pull/828) Parse an instant-seconds field (`ChronoField.INSTANT_SECONDS`) together with an offset or zone, e.g. `86402 9000`, into a `ZonedDateTime`, `LocalDateTime` or `Instant`; port the missing resolve steps of ThreeTen-Backport's `DateTimeBuilder` (merge instant fields, cross check, fractional seconds) and its `TestDateTimeParsing`, which includes the tests of [ThreeTen/threetenbp#98](https://github.com/ThreeTen/threetenbp/pull/98) ([@pithu](https://github.com/pithu))
        Parsed fields that contradict the resolved date-time, such as a second-of-day that differs from the parsed hour, minute and second, now throw a `DateTimeException`, as in java.time.
    * [#829](https://github.com/js-joda/js-joda/pull/829) Add missing TypeScript declarations: `OffsetDateTime.toZonedDateTime()`, `Year.format()`, `ZoneOffset.query()`, `Duration.minusDuration()`, `IsoChronology.INSTANCE` and `IsoChronology.date()`, `DecimalStyle.STANDARD` and `DecimalStyle.withZeroDigit()`, `withPositiveSign()`, `withNegativeSign()`, `withDecimalSeparator()` ([@pithu](https://github.com/pithu))
* `extra`
    * [#829](https://github.com/js-joda/js-joda/pull/829) Add missing TypeScript declarations: `Interval.ALL`, `OffsetDate.MIN`, `OffsetDate.MAX`, `OffsetDate.FROM`, `Quarter.FROM`, `Quarter.hashCode()`, `YearQuarter.FROM` and `YearWeek.FROM` ([@pithu](https://github.com/pithu))

## 2026-10-02 (@js-joda/timezone 3.0.0)

### Versions

- @js-joda/locale@5.3.1
- @js-joda/timezone@3.0.0
- @js-joda/locale_* prebuilt locale packages (patch release)

#### :boom: Breaking Change
* `timezone`
    * [#821](https://github.com/js-joda/js-joda/pull/821) Remove the fixed-year bundles `js-joda-timezone-1970-2030`, `js-joda-timezone-2012-2022` and `js-joda-timezone-2017-2027`; use the full bundle or one of the `-4-year-range`, `-10-year-range`, `-60-year-range`, `-300-year-range` or `-lifetime-range` bundles instead ([@pithu](https://github.com/pithu))

#### :rocket: Enhancement
* `locale`
    * Allow `@js-joda/timezone` 3 as peer dependency of `@js-joda/locale` and the prebuilt `@js-joda/locale_*` packages (`^2.25.0 || ^3.0.0`) ([@pithu](https://github.com/pithu))
* `timezone`
    * [#821](https://github.com/js-joda/js-joda/pull/821) Add the `-300-year-range` bundle (current year ± 150, 1876 to 2176 for the 2026 data) and the `-lifetime-range` bundle for birth dates of living people (current year - 120 to + 15, 1906 to 2041), and document the size and range of all bundles ([@pithu](https://github.com/pithu))
    * [#817](https://github.com/js-joda/js-joda/pull/817) Generate the tzdb data in this repository with the new private package `@js-joda/tzdb-builder` instead of moment-timezone; add the `-4-year-range` and `-60-year-range` bundles; the packed data carries an isdst flag per period type (backward compatible) ([@pithu](https://github.com/pithu))
        The bundled zone data is unchanged. The raw data files in the repository (`data/packed/*.json`, `data/unpacked/*.json`, not part of the npm package) change their format: the `countries` key and the per-zone `population` and `countries` values are removed; packed zone strings get a 7th field with the isdst flags and an empty population field; unpacked zones get an `isdsts` array. The `transform-data` npm script is removed, use `npm run generate` in `packages/tzdb-builder` instead.
    * [#820](https://github.com/js-joda/js-joda/pull/820) update tzdb to version 2026e ([@pithu](https://github.com/pithu))

## 2026-10-02 (@js-joda/core 6.2.0)

### Versions

- @js-joda/core@6.2.0
- @js-joda/locale@5.3.0
- @js-joda/timezone@2.26.0

#### :bug: Bug Fix
* `core`
    * [#815](https://github.com/js-joda/js-joda/pull/815) fix(core): truncate Instant.until MICROS toward zero ([@youdie006](https://github.com/youdie006))
    * [#814](https://github.com/js-joda/js-joda/pull/814) fix(core): truncate signed duration division toward zero ([@agammann](https://github.com/agammann))
    * [#812](https://github.com/js-joda/js-joda/pull/812) fix(core): correct ISO_WEEK_DATE and enable ISO week/quarter parsing ([@binggao1230](https://github.com/binggao1230))
        `DateTimeFormatter.ISO_WEEK_DATE` now uses the ISO week-based year, e.g. `2013-12-30` formats as `2014-W01-1` and back. Before, the result was off by a week in most years. Dates with week-based-year or quarter fields (`YEAR` + `QUARTER_OF_YEAR` + `DAY_OF_QUARTER`) can now be parsed.

#### :house: Dependency update
* `locale`
    * [#813](https://github.com/js-joda/js-joda/pull/813) Bump brace-expansion from 2.0.2 to 2.1.4 in /packages/locale ([@dependabot[bot]](https://github.com/apps/dependabot))
    * [#811](https://github.com/js-joda/js-joda/pull/811) Bump axios from 1.17.0 to 1.18.1 in /packages/locale ([@dependabot[bot]](https://github.com/apps/dependabot))

## 2026-07-10

### Versions

- @js-joda/core@6.1.0
- @js-joda/locale@5.2.0
- @js-joda/timezone@2.25.2

#### :rocket: Enhancement
* Other
    * [#806](https://github.com/js-joda/js-joda/pull/806) docs: clarify contributions must derive from threeten-bp, not OpenJDK ([@pithu](https://github.com/pithu))

#### :bug: Bug Fix
* `locale`
    * [#810](https://github.com/js-joda/js-joda/pull/810) fix(locale): exclude non-uniquely-parsable text styles from parsing ([@CedricConday](https://github.com/CedricConday))
* `core`
    * [#805](https://github.com/js-joda/js-joda/pull/805) fix(core): correct Duration.toString for negative seconds on minute boundary ([@spokodev](https://github.com/spokodev))
    * [#804](https://github.com/js-joda/js-joda/pull/804) fix: Instant.parse should accept an offset and resolve to the UTC instant (#731) ([@CedricConday](https://github.com/CedricConday))
    * [#803](https://github.com/js-joda/js-joda/pull/803) Fix toSecondsPart typo in Duration Flow type definition ([@greymoth-jp](https://github.com/greymoth-jp))
    * [#809](https://github.com/js-joda/js-joda/pull/809) fix(core): initialize parsed excessDays to Period.ZERO ([@spokodev](https://github.com/spokodev))
    * [#808](https://github.com/js-joda/js-joda/pull/808) fix(core): truncate Instant toward negative infinity for pre-epoch values ([@spokodev](https://github.com/spokodev))
    * [#807](https://github.com/js-joda/js-joda/pull/807) fix: parse zone ids that share a prefix with a fixed id ([@apoorva-01](https://github.com/apoorva-01))
    * Instant.parse() doesn't work with ISO8601 timestamp with offset ([@fluidsonic](https://github.com/fluidsonic))

#### :house: Dependency update
* `locale`
    * [#802](https://github.com/js-joda/js-joda/pull/802) Bump form-data from 4.0.5 to 4.0.6 in /packages/locale ([@dependabot[bot]](https://github.com/apps/dependabot))
    * [#801](https://github.com/js-joda/js-joda/pull/801) Bump axios from 1.13.6 to 1.17.0 in /packages/locale ([@dependabot[bot]](https://github.com/apps/dependabot))
    * [#798](https://github.com/js-joda/js-joda/pull/798) Bump follow-redirects from 1.15.11 to 1.16.0 in /packages/locale ([@dependabot[bot]](https://github.com/apps/dependabot))

## 2026-04-08

### Versions

- @js-joda/locale@5.1.0

#### :bug: Bug Fix
* `locale`
    * [#796](https://github.com/js-joda/js-joda/pull/796) Make @js-joda/locale peer dependencies to cldr-data and @js-joda/timezone optional ([@pithu](https://github.com/pithu))
        This allows to use @js-joda/locale without @js-joda/timezone and makes it easier to bundle locale language packages without cldr-data.

## 2026-03-28

### Versions

- @js-joda/timezone@2.25.0

#### :rocket: Enhancement
* `timezone`
    * [#788](https://github.com/js-joda/js-joda/pull/788) update tzdb to version 2026a ([@pithu](https://github.com/pithu))

## 2026-03-27

### Versions

- @js-joda/core@6.0.0
- @js-joda/locale@5.0.0

#### :rocket: Enhancement
* `locale`
  * Enable Multi-locale import: importing multiple prebuilt locale packages (e.g. `@js-joda/locale_en` + `@js-joda/locale_de`) no longer breaks each other. 
      * Prebuilt packages now register CLDR data via `registerLocaleData()` into the single shared `@js-joda/locale` instance.
      * Prebuilt locale packages now declare `@js-joda/locale` as a peer dependency instead of bundling the locale implementation.
      * Import `Locale` from `@js-joda/locale` to access the `Locale` class. See below for an example.
  * [#775](https://github.com/js-joda/js-joda/pull/775) Add a prebuilt `ar` locale ([@Oussemasahbeni](https://github.com/Oussemasahbeni))
* `core`
  * Simplify `nativeJs` function ([@pithu](https://github.com/pithu))
  * [#749](https://github.com/js-joda/js-joda/pull/749) remove IE11 support

```js
// Previous versions (@js-joda/core@5.x)
const { Locale } = require('@js-joda/locale_en');

// New style (@js-joda/core@6.0.0 and @js-joda/locale@5.0.0)
const { Locale } = require('@js-joda/locale');  // always import Locale from here
require('@js-joda/locale_en');                  // side-effect: registers EN locale data

// Then, e.g., 
const formatter = DateTimeFormatter.ofPattern(x).withLocale(Locale.ENGLISH);
```

#### :house: Dependency update
* Other
    * [#779](https://github.com/js-joda/js-joda/pull/779) Bump lodash from 4.17.21 to 4.17.23 in /packages/examples ([@dependabot[bot]](https://github.com/apps/dependabot))
* `examples`
    * [#778](https://github.com/js-joda/js-joda/pull/778) Bump lodash from 4.17.21 to 4.17.23 ([@dependabot[bot]](https://github.com/apps/dependabot))

## 2026-01-22

### Versions

- @js-joda/core@5.7.0
- @js-joda/timezone@2.23.0

#### :rocket: Enhancement
* `core`
  * [#777](https://github.com/js-joda/js-joda/pull/777) Add support for Duration part methods ([@nehalem501](https://github.com/nehalem501))
* `core`, `timezone`
  * [#768](https://github.com/js-joda/js-joda/pull/768) Make it less easy to misuse the timezone module ([@jstasiak](https://github.com/jstasiak))

#### :house: Dependency update
* [#756](https://github.com/js-joda/js-joda/pull/756) npm audit fix ([@pithu](https://github.com/pithu))


## 2025-03-31

### Versions

- @js-joda/core@5.6.5
- @js-joda/timezone@2.22.0

#### :rocket: Enhancement
* `timezone`
  * [#755](https://github.com/js-joda/js-joda/pull/755) Update tzdb to 2025b ([@pithu](https://github.com/pithu))

#### :bug: Bug Fix
* `core`
  * [#751](https://github.com/js-joda/js-joda/pull/751) Correct typing for YearMonth.isValidDay() ([@ianparkinson](https://github.com/ianparkinson))

#### :house: Dependency update
* [#753](https://github.com/js-joda/js-joda/pull/753) Bump serialize-javascript and mocha ([@dependabot[bot]](https://github.com/apps/dependabot))

## 2025-01-09

### Versions

- @js-joda/core@5.6.4
- @js-joda/extra@0.12.2
- @js-joda/locale@4.4.15.0
- @js-joda/timezone@2.21.2

#### :rocket: Enhancement
* `core`
  * [#737](https://github.com/js-joda/js-joda/pull/737) Improve MathUtil.verifyInt performance ([@pithu](https://github.com/pithu))
* `locale`
  * [#747](https://github.com/js-joda/js-joda/pull/747) prebuilt packages for new locales: Ukrainian, Czech, Slovakian and Turkish (uk, cs, sk, tr) ([@marcinkozaczyk](https://github.com/marcinkozaczyk))
  * [#732](https://github.com/js-joda/js-joda/pull/732) prebuilt packages for new locales: Lithuania, Norway (lt, nb-no, nn-no) ([@mstawick](https://github.com/mstawick))

#### :bug: Bug Fix
* [#744](https://github.com/js-joda/js-joda/pull/744) docs: fix formatting documentation ([@janoma](https://github.com/janoma))

#### :house: Dependency update
* `core`, `extra`, `locale`, `timezone`
  * [#748](https://github.com/js-joda/js-joda/pull/748) upgrade github actions ([@pithu](https://github.com/pithu))
* Other
  * [#740](https://github.com/js-joda/js-joda/pull/740) Bump rollup from 3.8.1 to 3.29.5 ([@dependabot[bot]](https://github.com/apps/dependabot))
  * [#741](https://github.com/js-joda/js-joda/pull/741) Bump cookie and socket.io ([@dependabot[bot]](https://github.com/apps/dependabot))
  * [#738](https://github.com/js-joda/js-joda/pull/738) Bump body-parser from 1.20.1 to 1.20.3 ([@dependabot[bot]](https://github.com/apps/dependabot))
  * [#736](https://github.com/js-joda/js-joda/pull/736) Bump webpack from 5.76.1 to 5.94.0 ([@dependabot[bot]](https://github.com/apps/dependabot))
  * [#730](https://github.com/js-joda/js-joda/pull/730) Bump ws, socket.io and webdriverio ([@dependabot[bot]](https://github.com/apps/dependabot))
* `locale`
  * [#735](https://github.com/js-joda/js-joda/pull/735) Bump requirejs from 2.3.6 to 2.3.7 in /packages/locale ([@dependabot[bot]](https://github.com/apps/dependabot))

## 2024-06-18

### Versions

- @js-joda/core@5.6.3

#### :bug: Bug Fix
* `core`
  * [#727](https://github.com/js-joda/js-joda/pull/727) Added toString in YearMonth type definition ([@SaichandChowdary](https://github.com/SaichandChowdary))

#### :house: Dependency update
* [#726](https://github.com/js-joda/js-joda/pull/726) Bump braces from 3.0.2 to 3.0.3 ([@dependabot[bot]](https://github.com/apps/dependabot))

## 2024-06-17

### Versions

- @js-joda/locale@4.14.0

#### :bug: Bug Fix
* `locale`
  * [#729](https://github.com/js-joda/js-joda/pull/729) Include source maps for ESM ([@joshkel](https://github.com/joshkel))

## 2024-06-11

### Versions

- @js-joda/locale@4.12.0

#### :rocket: Enhancement
* `locale`
  * [#722](https://github.com/js-joda/js-joda/pull/722) add module property for es builds to locale packages ([@cercatrice](https://github.com/cercatrice))

#### :bug: Bug Fix
* [#723](https://github.com/js-joda/js-joda/pull/723) Fix DateTimeFormatter ISO_DATE_TIME docs example ([@themichaellai](https://github.com/themichaellai))

#### :house: Dependency update
* [#721](https://github.com/js-joda/js-joda/pull/721) Bump ejs from 3.1.8 to 3.1.10 ([@dependabot[bot]](https://github.com/apps/dependabot))


## 2024-04-19-3

### Versions

- @js-joda/locale@4.11.0
- @js-joda/timezone@2.21.0

#### :rocket: Enhancement
* `locale`, `timezone`
  * update tzdb to 2024a

## 2024-04-19-2

### Versions

- @js-joda/locale@4.10.0
- @js-joda/timezone@2.20.0

#### :rocket: Enhancement
* `locale`, `timezone`
  * update tzdb to 2023d


## 2024-04-19

### Versions

- @js-joda/extra@0.12.0
- @js-joda/locale@4.9.0
- @js-joda/timezone@2.19.0

#### :rocket: Enhancement
* `extra`, `locale`, `timezone`
  * [#692](https://github.com/js-joda/js-joda/pull/692) add esm modules in package.json files ([@alisabzevari](https://github.com/alisabzevari))


## 2024-03-13

### Versions

- @js-joda/core@5.6.2
- @js-joda/extra@0.11.6
- @js-joda/locale@4.8.13
- @js-joda/timezone@2.18.3

#### :bug: Bug Fix
* `core`
  * [#714](https://github.com/js-joda/js-joda/pull/714) [core] Fix type definitions for DateTimeFormatterBuilder#appendValue ([@florian-h05](https://github.com/florian-h05))
  * [#713](https://github.com/js-joda/js-joda/pull/713) Add type definition for Duration#plusDuration ([@syxolk](https://github.com/syxolk))

#### :house: Dependency update
* Other
  * [#703](https://github.com/js-joda/js-joda/pull/703) Bump @babel/traverse from 7.20.10 to 7.23.2 ([@dependabot[bot]](https://github.com/apps/dependabot))
  * [#709](https://github.com/js-joda/js-joda/pull/709) Bump follow-redirects from 1.15.2 to 1.15.4 in /packages/locale ([@dependabot[bot]](https://github.com/apps/dependabot))
* `locale`
  * [#710](https://github.com/js-joda/js-joda/pull/710) Bump follow-redirects from 1.15.2 to 1.15.4 ([@dependabot[bot]](https://github.com/apps/dependabot))

## 2023-10-12

### Versions

- @js-joda/core@5.6.1
- @js-joda/extra@0.11.5
- @js-joda/locale@4.8.12
- @js-joda/timezone@2.18.2

#### :bug: Bug Fix
* `core`
  * [#701](https://github.com/js-joda/js-joda/pull/701) Removed duplicate declaration of the static ISO_OFFSET_TIME DateTimeF… ([@AndreasBrie](https://github.com/AndreasBrie))


## 2023-10-10

### Versions

- @js-joda/core@5.6.0
- @js-joda/extra@0.11.4
- @js-joda/locale@4.8.11
- @js-joda/timezone@2.18.1

#### :rocket: Enhancement
* `core`
    * [#699](https://github.com/js-joda/js-joda/pull/699) Add more built-in date-time formats to typings ([@adamschoenemann](https://github.com/adamschoenemann))
    * [#698](https://github.com/js-joda/js-joda/pull/698) Feature DateTimeFormatterBuilder.parseDefaulting() ([@m-jung](https://github.com/m-jung))
* Other
    * [#697](https://github.com/js-joda/js-joda/pull/697) fix broken link ([@takashima0411](https://github.com/takashima0411))

#### :house: Dependency update
* [#694](https://github.com/js-joda/js-joda/pull/694) Bump socket.io-parser from 4.2.1 to 4.2.4 ([@dependabot[bot]](https://github.com/apps/dependabot))
* [#687](https://github.com/js-joda/js-joda/pull/687) Bump word-wrap from 1.2.3 to 1.2.4 ([@dependabot[bot]](https://github.com/apps/dependabot))

## 2023-04-12

### Versions

- @js-joda/core@5.5.3
- @js-joda/extra@0.11.3
- @js-joda/locale@4.8.10
- @js-joda/timezone@2.18.0

#### :rocket: Enhancement
* `extra`, `timezone`
  * [#680](https://github.com/js-joda/js-joda/pull/680) update to ianna tzdb 2023c ([@pithu](https://github.com/pithu))

#### :bug: Bug Fix
* `core`
  * [#674](https://github.com/js-joda/js-joda/pull/674) Fix optional parameter type of appendInstant method ([@alisabzevari](https://github.com/alisabzevari))

#### :house: Dependency update
* [#672](https://github.com/js-joda/js-joda/pull/672) Bump ua-parser-js from 0.7.32 to 0.7.33 ([@dependabot[bot]](https://github.com/apps/dependabot))
* [#676](https://github.com/js-joda/js-joda/pull/676) Bump webpack from 5.75.0 to 5.76.1 ([@dependabot[bot]](https://github.com/apps/dependabot))
* [#669](https://github.com/js-joda/js-joda/pull/669) Bump json5 from 1.0.1 to 1.0.2 ([@dependabot[bot]](https://github.com/apps/dependabot))
 
## 2023-01-07

### Versions

- @js-joda/core@5.5.2
- @js-joda/extra@0.11.2
- @js-joda/locale@4.8.9
- @js-joda/timezone@2.17.2

#### :bug: Bug Fix
* `core`
  * [#668](https://github.com/js-joda/js-joda/pull/668) Revert native js to previous impl ([@pithu](https://github.com/pithu))

## 2023-01-02

### Versions

- @js-joda/core@5.5.1
- @js-joda/extra@0.11.1
- @js-joda/locale@4.8.8
- @js-joda/timezone@2.17.1

#### :bug: Bug Fix
* `core`
  * [#665](https://github.com/js-joda/js-joda/pull/665) hot fix native js ([@pithu](https://github.com/pithu))

## 2022-12-28 / 2

### Versions

@js-joda/timezone@2.17.0

#### :rocket: Enhancement
* `timezone`
  * [#661](https://github.com/js-joda/js-joda/pull/661) update tzdb 2022g ([@pithu](https://github.com/pithu))

## 2022-12-28 / 1

### Versions

@js-joda/timezone@2.16.0

#### :rocket: Enhancement
* `timezone`
  * [#660](https://github.com/js-joda/js-joda/pull/660) update tzdb 2022f ([@pithu](https://github.com/pithu))

## 2022-12-27

### Versions

@js-joda/core@5.5.0, @js-joda/extra@0.11.0, @js-joda/locale@4.8.7, @js-joda/timezone@2.15.1

#### :rocket: Enhancement
* `core`, `extra`
  * [#648](https://github.com/js-joda/js-joda/pull/648) rewrite `NativeJsTemporal` to support all common `TemporalField`s ([@perceptron8](https://github.com/perceptron8))
  * [#657](https://github.com/js-joda/js-joda/pull/657) add extra/Temporals ([@perceptron8](https://github.com/perceptron8))
* `timezone`
  * [#646](https://github.com/js-joda/js-joda/pull/646) add iana tzdb 2022f data files ([@pithu](https://github.com/pithu))

#### :bug: Bug Fix
* `extra`
  * [#654](https://github.com/js-joda/js-joda/pull/654) fix README ([@pithu](https://github.com/pithu))

#### :house: Dependency update
* `core`, `extra`, `locale`, `timezone`
  * [#659](https://github.com/js-joda/js-joda/pull/659) upgrade npm packages (ncu -u) ([@pithu](https://github.com/pithu))


## 2022-10-18

### Versions

@js-joda/core@5.4.2, @js-joda/extra@0.10.2, @js-joda/locale@4.8.6, @js-joda/timezone@2.15.0

#### :rocket: Enhancement
* `locale`
  * [#637](https://github.com/js-joda/js-joda/pull/637) update urls in locale packages ([@Inok](https://github.com/Inok))
* `timezone`
  * [#636](https://github.com/js-joda/js-joda/pull/636) fix urls in timezone package ([@Inok](https://github.com/Inok))
  * [#634](https://github.com/js-joda/js-joda/pull/634) update tzdb to 2022e ([@pithu](https://github.com/pithu))
* `core`
  * [#635](https://github.com/js-joda/js-joda/pull/635) core - sync homepage in package.json and bower.json ([@Inok](https://github.com/Inok))


## 2022-09-30

### Versions

@js-joda/core@5.4.1, @js-joda/extra@0.10.1, @js-joda/locale@4.8.5, @js-joda/timezone@2.14.0

#### :rocket: Enhancement
* `timezone`
  * [#632](https://github.com/js-joda/js-joda/pull/632) update tzdb to 2022d ([@pithu](https://github.com/pithu))
* `core`, `extra`, `locale`, `timezone`
  * [#628](https://github.com/js-joda/js-joda/pull/628) Rename default branch from master to main ([@pithu](https://github.com/pithu))

#### :bug: Bug Fix
* `core`, `extra`
  * [#630](https://github.com/js-joda/js-joda/pull/630) lengthInDays(): POSITIVE_INFINITY instead of NaN if range is unbounded ([@perceptron8](https://github.com/perceptron8))

## 2022-09-22 / 2

### Versions

@js-joda/core@5.4.0, @js-joda/extra@0.10.0, @js-joda/locale@4.8.4, @js-joda/timezone@2.13.1

#### :rocket: Enhancement
* `core`, `extra`
  * [#622](https://github.com/js-joda/js-joda/pull/622) extra types ([@perceptron8](https://github.com/perceptron8))

#### :bug: Bug Fix
* `core`
  * [#621](https://github.com/js-joda/js-joda/pull/621) fix rounding in OffsetTime and YearMonth ([@perceptron8](https://github.com/perceptron8))

## 2022-09-22

### Versions

@js-joda/core@5.3.2, @js-joda/extra@0.9.1, @js-joda/locale@4.8.3, @js-joda/timezone@2.13.0, @js-joda/locale_da@4.8.3

#### :rocket: Enhancement
* `timezone`
  * [#626](https://github.com/js-joda/js-joda/pull/626) Upgrade tzdb to 2022c ([@pithu](https://github.com/pithu))


## 2022-08-18

### Versions

@js-joda/core@5.3.1, @js-joda/extra@0.9.0, @js-joda/locale@4.8.2, @js-joda/timezone@2.12.2

#### :rocket: Enhancement
* `core`, `extra`
  * [#614](https://github.com/js-joda/js-joda/pull/614) add DayOfMonth and DayOfYear ([@perceptron8](https://github.com/perceptron8))

## 2022-08-14 / 2

### Versions

@js-joda/core v5.3.0, @js-joda/extra v0.8.1, @js-joda/locale v4.8.1, @js-joda/timezone v2.12.1

#### :house: Dependency update
* Other
  * [#616](https://github.com/js-joda/js-joda/pull/616) Bump parse-url from 6.0.0 to 6.0.5 ([@dependabot[bot]](https://github.com/apps/dependabot))
  * [#615](https://github.com/js-joda/js-joda/pull/615) Bump terser from 5.10.0 to 5.14.2 ([@dependabot[bot]](https://github.com/apps/dependabot))
  * [#613](https://github.com/js-joda/js-joda/pull/613) Bump moment from 2.29.1 to 2.29.4 ([@dependabot[bot]](https://github.com/apps/dependabot))
  * [#607](https://github.com/js-joda/js-joda/pull/607) Bump ejs from 3.1.6 to 3.1.7 ([@dependabot[bot]](https://github.com/apps/dependabot))
* `examples`
  * [#612](https://github.com/js-joda/js-joda/pull/612) Bump moment from 2.29.1 to 2.29.4 in /packages/examples ([@dependabot[bot]](https://github.com/apps/dependabot))

## 2022-08-14

### Versions

@js-joda/core v5.3.0, @js-joda/extra v0.8.1, @js-joda/locale v4.8.0, @js-joda/timezone v2.12.1

#### :rocket: Enhancement
* `locale`
  * [#606](https://github.com/js-joda/js-joda/pull/606) Add a prebuilt en-gb locale ([@benlondon](https://github.com/benlondon))
  * [#599](https://github.com/js-joda/js-joda/pull/599) prebuilt packages for new locales (pl, da, el) ([@mstawick](https://github.com/mstawick))
* `core`
  * [#590](https://github.com/js-joda/js-joda/pull/590) Add Instant micro methods to Typescript definitions. ([@mattbishop](https://github.com/mattbishop))
* Other
  * [#591](https://github.com/js-joda/js-joda/pull/591) Fix formatting in simple parser example ([@kcsmnt0](https://github.com/kcsmnt0))

#### :house: Dependency update
* [#596](https://github.com/js-joda/js-joda/pull/596) Bump karma from 6.3.9 to 6.3.16 ([@dependabot[bot]](https://github.com/apps/dependabot))
* [#594](https://github.com/js-joda/js-joda/pull/594) Bump follow-redirects from 1.14.7 to 1.14.8 ([@dependabot[bot]](https://github.com/apps/dependabot))
* [#589](https://github.com/js-joda/js-joda/pull/589) Bump node-fetch from 2.6.5 to 2.6.7 ([@dependabot[bot]](https://github.com/apps/dependabot))
* [#587](https://github.com/js-joda/js-joda/pull/587) Bump log4js from 6.3.0 to 6.4.0 ([@dependabot[bot]](https://github.com/apps/dependabot))

## 2022-01-19

### Versions

@js-joda/core@5.2.0, @js-joda/extra@0.8.0, @js-joda/locale@4.7.0, @js-joda/timezone@2.12.0

### Changes

#### :rocket: Enhancement
* `core`
    * [#584](https://github.com/js-joda/js-joda/pull/584) Support for Instant micros -- ofEpochMicros, plus and minus micros. ([@mattbishop](https://github.com/mattbishop))
* `core`, `examples`, `extra`, `locale`, `timezone`
    * [#579](https://github.com/js-joda/js-joda/pull/579) Upgrade all dependencies and bundle all packages with `rollup.js` instead of `webpack` ([@pithu](https://github.com/pithu))
* Other
    * [#581](https://github.com/js-joda/js-joda/pull/581) Add github action for stale handling ([@pithu](https://github.com/pithu))


## Previous changes

For previous versions check the `CHANGELOG.md` files in the package directories:

- [@js-joda/core up to 5.1.0](packages/core/CHANGELOG.md) 
- [@js-joda/extra up to 0.7.0](packages/extra/CHANGELOG.md) 
- [@js-joda/locale up to 4.6.0](packages/locale/CHANGELOG.md)
- [@js-joda/timezone up to 2.11.0](packages/timezone/CHANGELOG.md) 
