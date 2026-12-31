/**
 * @copyright (c) 2016, Philipp Thürwächter & Pattrick Hüper
 * @license BSD-3-Clause (see LICENSE.md in the root directory of this source tree)
 */
import { expect } from 'chai';

import '../_init';

import { DateTimeFormatter } from '../../src/format/DateTimeFormatter';
import { ResolverStyle } from '../../src/format/ResolverStyle';
import { DateTimeParseException, NullPointerException } from '../../src/errors';
import { DateTimeFormatterBuilder } from '../../src/format/DateTimeFormatterBuilder';
import { ChronoField } from '../../src/temporal/ChronoField';
import { IsoFields } from '../../src/temporal/IsoFields';
import { LocalDateTime } from '../../src/LocalDateTime';
import { ZoneId } from '../../src/ZoneId';
import { ZoneOffset } from '../../src/ZoneOffset';
import { ZonedDateTime } from '../../src/ZonedDateTime';
import { LocalDate } from '../../src/LocalDate';
import { LocalTime } from '../../src/LocalTime';
import { OffsetDateTime } from '../../src/OffsetDateTime';
import { IsoChronology } from '../../src/chrono/IsoChronology';
import { TemporalQueries } from '../../src/temporal/TemporalQueries';

/* these tests are not copied from threetenbp, but js-joda tests to increase coverage */
describe('js-joda DateTimeFormatterTest', () => {
    describe('withResolverStyle', () => {
        it('should set the ResolverStyle', () => {
            let formatter = DateTimeFormatter.ofPattern('uuuu');
            expect(formatter._resolverStyle).to.eql(ResolverStyle.SMART);
            formatter = formatter.withResolverStyle(ResolverStyle.STRICT);
            expect(formatter._resolverStyle).to.eql(ResolverStyle.STRICT);
        });
        it('should return the same DateTimeFormatter it has been called with', () => {
            const formatter = DateTimeFormatter.ofPattern('uuuu');
            const newFormatter = formatter.withResolverStyle(formatter._resolverStyle);
            expect(newFormatter).to.equal(formatter);
        });
        it('should fail with NullPointerException if param is null', () => {
            expect(() => {
                const formatter = DateTimeFormatter.ofPattern('uuuu');
                formatter.withResolverStyle(null);
            }).to.throw(NullPointerException);
        });
    });

    describe('aligned week of month', () => {
        function formatter(dayField, style) {
            return new DateTimeFormatterBuilder()
                .appendPattern('uuuu-MM-')
                .appendValue(ChronoField.ALIGNED_WEEK_OF_MONTH)
                .appendLiteral('-')
                .appendValue(dayField)
                .toFormatter(style);
        }

        it('round-trips a leap day with either an aligned day or an ISO weekday', () => {
            const date = LocalDate.of(2024, 2, 29);
            for (const dayField of [ChronoField.ALIGNED_DAY_OF_WEEK_IN_MONTH, ChronoField.DAY_OF_WEEK]) {
                const fmt = formatter(dayField, ResolverStyle.STRICT);
                expect(LocalDate.parse(date.format(fmt), fmt)).to.eql(date);
            }
        });

        it('finds the requested weekday starting from the first day of the aligned week', () => {
            const fmt = formatter(ChronoField.DAY_OF_WEEK, ResolverStyle.STRICT);
            expect(LocalDate.parse('2023-01-1-1', fmt)).to.eql(LocalDate.of(2023, 1, 2));
            expect(() => LocalDate.parse('2023-01-1-8', fmt)).to.throw(DateTimeParseException);
        });

        it('allows a fifth week to spill into March only outside strict mode', () => {
            const fmt = formatter(ChronoField.ALIGNED_DAY_OF_WEEK_IN_MONTH, ResolverStyle.SMART);
            expect(LocalDate.parse('2023-02-5-1', fmt)).to.eql(LocalDate.of(2023, 3, 1));
            expect(() => LocalDate.parse('2023-02-5-1', fmt.withResolverStyle(ResolverStyle.STRICT))).to.throw(DateTimeParseException);
            expect(() => LocalDate.parse('2023-02-6-1', fmt)).to.throw(DateTimeParseException);
        });

        it('normalizes out-of-range fields in lenient mode', () => {
            const fmt = formatter(ChronoField.ALIGNED_DAY_OF_WEEK_IN_MONTH, ResolverStyle.LENIENT);
            expect(LocalDate.parse('2024-13-6-8', fmt)).to.eql(LocalDate.of(2025, 2, 12));
        });
    });

    describe('appendOffset', () => {
        it('leaves the following seconds field for the next parser', () => {
            const date = OffsetDateTime.parse('2024-02-29T12:00:07+05:30');
            for (const pattern of ["uuuu-MM-dd'T'HH:mmXXss", "uuuu-MM-dd'T'HH:mmXXX:ss"]) {
                const formatter = DateTimeFormatter.ofPattern(pattern);
                expect(OffsetDateTime.parse(formatter.format(date), formatter)).to.eql(date);
            }
        });

        it('requires uppercase offset seconds only in strict mode', () => {
            for (const [pattern, text] of [['+HHMMSS', '+0530'], ['+HH:MM:SS', '+05:30']]) {
                const strict = new DateTimeFormatterBuilder().appendOffset(pattern, 'Z').toFormatter();
                const lenient = new DateTimeFormatterBuilder().parseLenient().appendOffset(pattern, 'Z').toFormatter();
                expect(() => strict.parse(text)).to.throw(DateTimeParseException);
                expect(lenient.parse(text).query(TemporalQueries.offset())).to.eql(ZoneOffset.of('+05:30'));
            }
        });
    });

    describe('ISO formatters', () => {
        const zonedDateTime = LocalDateTime.parse('2018-04-28T12:34').atZone(ZoneOffset.ofHours(2));

        // an offset that is not whole hours or minutes, and UTC
        const oddOffset = OffsetDateTime.of(LocalDateTime.parse('2018-01-01T00:00'), ZoneOffset.ofHoursMinutesSeconds(-5, -30, -15));
        const utc = OffsetDateTime.of(LocalDateTime.parse('2018-01-01T00:00'), ZoneOffset.UTC);

        it('should properly use BASIC_ISO_DATE format', () => {
            const f = DateTimeFormatter.BASIC_ISO_DATE;
            checkFormat(f, '20180428+0200');
            checkFormat(f, '20180101-053015', oddOffset);
            checkFormat(f, '20180101Z', utc);
            checkFormat(f, '20180428', LocalDate.of(2018, 4, 28));
            checkFormat(f, '20180428', LocalDateTime.parse('2018-04-28T12:34'));
            expect(LocalDate.parse('20180428', f)).to.eql(LocalDate.of(2018, 4, 28));
            expect(LocalDate.parse('20180428+0200', f)).to.eql(LocalDate.of(2018, 4, 28));
            expect(LocalDate.parse('20180428Z', f)).to.eql(LocalDate.of(2018, 4, 28));
            expect(LocalDate.parse('20180428z', f)).to.eql(LocalDate.of(2018, 4, 28));
            expect(f.parse('20180101-053015').query(TemporalQueries.offset())).to.eql(ZoneOffset.ofHoursMinutesSeconds(-5, -30, -15));
        });

        it('should properly use ISO_LOCAL_DATE format', () => {
            checkFormat(DateTimeFormatter.ISO_LOCAL_DATE, '2018-04-28');
        });

        it('should properly use ISO_OFFSET_DATE format', () => {
            checkFormat(DateTimeFormatter.ISO_OFFSET_DATE, '2018-04-28+02:00');
        });

        it('should properly use ISO_LOCAL_TIME format', () => {
            checkFormat(DateTimeFormatter.ISO_LOCAL_TIME, '12:34:00');
        });

        it('should properly use ISO_OFFSET_TIME format', () => {
            checkFormat(DateTimeFormatter.ISO_OFFSET_TIME, '12:34:00+02:00');
        });

        it('should properly use ISO_LOCAL_DATE_TIME format', () => {
            checkFormat(DateTimeFormatter.ISO_LOCAL_DATE_TIME, '2018-04-28T12:34:00');
        });

        it('should properly use ISO_OFFSET_DATE_TIME format', () => {
            checkFormat(DateTimeFormatter.ISO_OFFSET_DATE_TIME, '2018-04-28T12:34:00+02:00');
        });

        it('should properly use ISO_ZONED_DATE_TIME format', () => {
            const f = DateTimeFormatter.ISO_ZONED_DATE_TIME;
            const localDateTime = LocalDateTime.parse('2018-04-28T12:34');
            // a zone that is a ZoneOffset is not printed again in brackets
            checkFormat(f, '2018-04-28T12:34:00+02:00');
            checkFormat(f, '2018-04-28T12:34:00Z', localDateTime.atZone(ZoneOffset.UTC));
            checkFormat(f, '2018-01-01T00:00:00-05:30:15', oddOffset);
            // a region zone is printed in brackets
            checkFormat(f, '2018-04-28T12:34:00Z[UTC]', localDateTime.atZone(ZoneId.of('UTC')));
            checkFormat(f, '2018-04-28T12:34:00+02:00[UTC+02:00]', localDateTime.atZone(ZoneId.of('UTC+02:00')));
            // an offset in brackets can still be parsed
            expect(ZonedDateTime.parse('2018-04-28T12:34:00+02:00[+02:00]', f).toString()).to.eql('2018-04-28T12:34+02:00');
            expect(ZonedDateTime.parse('2018-04-28T12:34:00Z[Z]', f).toString()).to.eql('2018-04-28T12:34Z');
            expect(ZonedDateTime.parse(zonedDateTime.format(f), f).equals(zonedDateTime)).to.be.true;
        });

        it('should properly use ISO_ORDINAL_DATE format', () => {
            checkFormat(DateTimeFormatter.ISO_ORDINAL_DATE, '2018-118+02:00');
            checkFormat(DateTimeFormatter.ISO_ORDINAL_DATE, '2018-001-05:30:15', oddOffset);
            checkFormat(DateTimeFormatter.ISO_ORDINAL_DATE, '2018-001Z', utc);
            checkFormat(DateTimeFormatter.ISO_ORDINAL_DATE, '2018-118', LocalDate.of(2018, 4, 28));
            expect(LocalDate.parse('2018-118+02:00', DateTimeFormatter.ISO_ORDINAL_DATE)).to.eql(LocalDate.of(2018, 4, 28));
            expect(LocalDate.parse('2018-1Z', DateTimeFormatter.ISO_ORDINAL_DATE)).to.eql(LocalDate.of(2018, 1, 1));
            expect(LocalDate.parse('2018-001z', DateTimeFormatter.ISO_ORDINAL_DATE)).to.eql(LocalDate.of(2018, 1, 1));
            expect(DateTimeFormatter.ISO_ORDINAL_DATE.parse('2018-118+02:00').query(TemporalQueries.offset())).to.eql(ZoneOffset.ofHours(2));
            expect(DateTimeFormatter.ISO_ORDINAL_DATE.chronology()).to.equal(IsoChronology.INSTANCE);
            expect(LocalDateTime.parse('2018-01-01T00:00').format(DateTimeFormatter.ISO_ORDINAL_DATE)).to.eql('2018-001');
            expect(LocalDate.of(2018, 2, 9).format(DateTimeFormatter.ISO_ORDINAL_DATE)).to.eql('2018-040');
            expect(LocalDate.parse('2018-001', DateTimeFormatter.ISO_ORDINAL_DATE)).to.eql(LocalDate.of(2018, 1, 1));
            expect(LocalDate.parse('2018-1', DateTimeFormatter.ISO_ORDINAL_DATE)).to.eql(LocalDate.of(2018, 1, 1));
            expect(LocalDate.parse('2018-40', DateTimeFormatter.ISO_ORDINAL_DATE)).to.eql(LocalDate.of(2018, 2, 9));
            expect(() => LocalDate.parse('2018-366', DateTimeFormatter.ISO_ORDINAL_DATE)).to.throw(DateTimeParseException);
        });

        it('should properly use ISO_WEEK_DATE format', () => {
            const f = DateTimeFormatter.ISO_WEEK_DATE;
            checkFormat(f, '2018-W17-6+02:00');
            checkFormat(f, '2018-W01-1-05:30:15', oddOffset);
            checkFormat(f, '2018-W01-1Z', utc);
            checkFormat(f, '2018-W17-6', LocalDate.of(2018, 4, 28));
            expect(LocalDate.parse('2018-W17-6+02:00', f)).to.eql(LocalDate.of(2018, 4, 28));
            expect(LocalDate.parse('2018-w17-6z', f)).to.eql(LocalDate.of(2018, 4, 28));
            expect(f.parse('2018-W17-6+02:00').query(TemporalQueries.offset())).to.eql(ZoneOffset.ofHours(2));
        });

        it('should parse and format ISO_WEEK_DATE against ISO-8601 week dates', () => {
            const f = DateTimeFormatter.ISO_WEEK_DATE;
            // week 1 belongs to the week-based year and can start in the previous calendar year
            const cases = [
                ['2014-W01-1', '2013-12-30'],
                ['2015-W01-1', '2014-12-29'],
                ['2010-W01-5', '2010-01-08'],
                ['2020-W01-2', '2019-12-31'],
                ['2009-W01-1', '2008-12-29'],
                ['2015-W53-7', '2016-01-03'],  // 53-week year
                ['2020-W53-4', '2020-12-31'],  // 53-week year
                ['2004-W53-6', '2005-01-01'],  // 53-week year
                ['2018-W17-6', '2018-04-28'],
            ];
            for (const [week, iso] of cases) {
                expect(LocalDate.parse(week, f).toString()).to.eql(iso);
                expect(LocalDate.parse(iso).format(f)).to.eql(week);
            }
        });

        it('should properly use ISO_INSTANT format', () => {
            checkFormat(DateTimeFormatter.ISO_INSTANT, '2018-04-28T10:34:00Z');
        });

        describe('should properly use ISO_DATE format for', () => {
            it('LocalDate', () => {
                checkFormat(DateTimeFormatter.ISO_DATE, '2018-04-28', LocalDate.of(2018, 4, 28));
            });
            it('LocalDateTime', () => {
                checkFormat(DateTimeFormatter.ISO_DATE, '2018-04-28', LocalDateTime.parse('2018-04-28T12:34'));
            });
            it('ZonedDateTime', () => {
                checkFormat(DateTimeFormatter.ISO_DATE, '2018-04-28+02:00');
            });
            it('ZonedDateTime at UTC', () => {
                checkFormat(DateTimeFormatter.ISO_DATE, '2018-04-28Z', LocalDateTime.parse('2018-04-28T12:34').atZone(ZoneOffset.UTC));
            });
        });

        describe('should properly use ISO_TIME format for', () => {
            it('LocalTime', () => {
                checkFormat(DateTimeFormatter.ISO_TIME, '12:34:56', LocalTime.of(12, 34, 56));
            });
            it('LocalDateTime', () => {
                checkFormat(DateTimeFormatter.ISO_TIME, '12:34:00', LocalDateTime.parse('2018-04-28T12:34'));
            });
            it('ZonedDateTime', () => {
                checkFormat(DateTimeFormatter.ISO_TIME, '12:34:00+02:00');
            });
            it('ZonedDateTime at UTC', () => {
                checkFormat(DateTimeFormatter.ISO_TIME, '12:34:00Z', LocalDateTime.parse('2018-04-28T12:34').atZone(ZoneOffset.UTC));
            });
        });

        describe('should properly use ISO_DATE_TIME format for', () => {
            it('LocalDateTime', () => {
                checkFormat(DateTimeFormatter.ISO_DATE_TIME, '2018-04-28T12:34:00', LocalDateTime.parse('2018-04-28T12:34'));
            });
            it('ZonedDateTime', () => {
                checkFormat(DateTimeFormatter.ISO_DATE_TIME, '2018-04-28T12:34:00+02:00');
            });
            it('ZonedDateTime at UTC', () => {
                checkFormat(DateTimeFormatter.ISO_DATE_TIME, '2018-04-28T12:34:00Z', LocalDateTime.parse('2018-04-28T12:34').atZone(ZoneOffset.UTC));
            });
            it('ZonedDateTime with a region zone', () => {
                const localDateTime = LocalDateTime.parse('2018-04-28T12:34');
                checkFormat(DateTimeFormatter.ISO_DATE_TIME, '2018-04-28T12:34:00Z[UTC]', localDateTime.atZone(ZoneId.of('UTC')));
                checkFormat(DateTimeFormatter.ISO_DATE_TIME, '2018-04-28T12:34:00+02:00[UTC+02:00]', localDateTime.atZone(ZoneId.of('UTC+02:00')));
            });
            it('ZonedDateTime with the SYSTEM zone', () => {
                // the default zone without @js-joda/timezone; ISO_OFFSET_DATE_TIME leaves the zone out
                const dateTime = LocalDateTime.parse('2018-04-28T12:34').atZone(ZoneId.SYSTEM);
                checkFormat(DateTimeFormatter.ISO_DATE_TIME, `${dateTime.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME)}[SYSTEM]`, dateTime);
            });
            it('OffsetDateTime', () => {
                checkFormat(DateTimeFormatter.ISO_DATE_TIME, '2018-01-01T00:00:00-05:30:15', oddOffset);
                checkFormat(DateTimeFormatter.ISO_DATE_TIME, '2018-01-01T00:00:00Z', utc);
            });
        });

        describe('should parse with ISO_DATE_TIME', () => {
            const f = DateTimeFormatter.ISO_DATE_TIME;

            it('a date-time without a zone', () => {
                expect(LocalDateTime.parse('2018-04-28T12:34:00', f).toString()).to.eql('2018-04-28T12:34');
                expect(ZonedDateTime.parse('2018-04-28T12:34:00+02:00', f).toString()).to.eql('2018-04-28T12:34+02:00');
                expect(ZonedDateTime.parse('2018-04-28T12:34:00Z', f).toString()).to.eql('2018-04-28T12:34Z');
            });
            it('a date-time with a zone', () => {
                expect(ZonedDateTime.parse('2018-04-28T12:34:00Z[UTC]', f).toString()).to.eql('2018-04-28T12:34Z[UTC]');
                expect(ZonedDateTime.parse('2018-04-28T12:34:00+02:00[UTC+02:00]', f).toString()).to.eql('2018-04-28T12:34+02:00[UTC+02:00]');
                expect(OffsetDateTime.parse('2018-04-28T12:34:00+02:00[UTC+02:00]', f).toString()).to.eql('2018-04-28T12:34+02:00');
                expect(LocalDateTime.parse('2018-04-28T12:34:00+02:00[UTC+02:00]', f).toString()).to.eql('2018-04-28T12:34');
            });
            it('its own output', () => {
                for (const zone of [ZoneOffset.UTC, ZoneOffset.ofHours(2), ZoneId.of('UTC'), ZoneId.of('UTC+02:00'), ZoneId.SYSTEM]) {
                    const dateTime = LocalDateTime.parse('2018-04-28T12:34').atZone(zone);
                    expect(ZonedDateTime.parse(dateTime.format(f), f).equals(dateTime)).to.be.true;
                }
            });
        });

        it('should not parse a zone without an offset, an unknown zone or an incomplete zone with ISO_DATE_TIME', () => {
            const f = DateTimeFormatter.ISO_DATE_TIME;
            for (const text of ['2018-04-28T12:34:00[UTC]', '2018-04-28T12:34:00Z[Unknown]', '2018-04-28T12:34:00Z[utc]', '2018-04-28T12:34:00Z[UTC', '2018-04-28T12:34:00Z[]']) {
                expect(() => ZonedDateTime.parse(text, f), text).to.throw(DateTimeParseException);
            }
        });

        // TODO: RFC_1123_DATE_TIME

        function checkFormat(formatter, expectedResult, dateTime = zonedDateTime) {
            expect(dateTime.format(formatter)).to.eql(expectedResult);
        }
    });

    // the cases of https://github.com/js-joda/js-joda/pull/816 by @youdie006
    describe('cross check of fields left over after resolving', () => {
        it('should accept a quarter that matches the parsed date', () => {
            const f = DateTimeFormatter.ofPattern('uuuu-\'Q\'Q-MM-dd');
            expect(LocalDate.parse('2020-Q1-02-01', f).toString()).to.equal('2020-02-01');
        });

        it('should reject a quarter that conflicts with the parsed date', () => {
            const f = DateTimeFormatter.ofPattern('uuuu-\'Q\'Q-MM-dd');
            expect(() => LocalDate.parse('2020-Q3-02-01', f)).to.throw(DateTimeParseException, /Cross check failed: QuarterOfYear 1 vs QuarterOfYear 3/);
        });

        it('should reject an am/pm value that conflicts with the parsed time', () => {
            const f = new DateTimeFormatterBuilder().appendPattern('HH:mm ').appendValue(ChronoField.AMPM_OF_DAY).toFormatter();
            expect(LocalTime.parse('10:00 0', f).toString()).to.equal('10:00');
            expect(() => LocalTime.parse('10:00 1', f)).to.throw(DateTimeParseException, /Cross check failed: AmPmOfDay 0 vs AmPmOfDay 1/);
        });

        it('should reject an ISO week date that conflicts with the parsed date', () => {
            const f = new DateTimeFormatterBuilder().appendPattern('uuuu-MM-dd ')
                .appendValue(IsoFields.WEEK_BASED_YEAR, 4).appendLiteral('-W')
                .appendValue(IsoFields.WEEK_OF_WEEK_BASED_YEAR, 2).toFormatter();
            expect(LocalDate.parse('2020-12-31 2020-W53', f).toString()).to.equal('2020-12-31');
            expect(() => LocalDate.parse('2020-12-31 2021-W53', f)).to.throw(DateTimeParseException, /Cross check failed: WeekBasedYear 2020 vs WeekBasedYear 2021/);
        });
    });

    describe('quotes in quoted pattern text', () => {
        it('should unescape every doubled quote', () => {
            const f = DateTimeFormatter.ofPattern("'it''s o''clock' HH");
            expect(LocalTime.of(5, 0).format(f)).to.equal("it's o'clock 05");
            expect(LocalTime.parse("it's o'clock 05", f).toString()).to.equal('05:00');
        });

        it('should escape every quote in toString', () => {
            const f = new DateTimeFormatterBuilder()
                .appendLiteral("it's o'clock")
                .appendOffset('+HH:MM', "it's o'clock")
                .toFormatter();
            expect(f.toString()).to.equal("'it''s o''clock'Offset(+HH:MM,'it''s o''clock')");
        });
    });
});
