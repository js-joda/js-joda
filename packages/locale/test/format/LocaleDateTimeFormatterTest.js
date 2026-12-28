/*
 * @copyright (c) 2017, Philipp Thuerwaechter & Pattrick Hueper
 * @license BSD-3-Clause (see LICENSE.md in the root directory of this source tree)
 */

import { expect } from 'chai';
import { DateTimeFormatter, LocalDate, OffsetDateTime, ZonedDateTime, ZoneOffset } from '@js-joda/core';
import '@js-joda/timezone';

import { Locale } from '../../src/js-joda-locale';

describe('LocaleDateTimeFormatter', () => {
    describe('stand-alone text styles', () => {

        it('formats LLLLL as narrow stand-alone month (#840)', () => {
            const f = DateTimeFormatter.ofPattern('LLLLL').withLocale(Locale.ENGLISH);
            expect(LocalDate.of(2026, 8, 30).format(f)).to.equal('A');
        });

        it('formats ccccc as narrow stand-alone day of week (#840)', () => {
            const f = DateTimeFormatter.ofPattern('ccccc').withLocale(Locale.ENGLISH);
            expect(LocalDate.of(2026, 8, 30).format(f)).to.equal('S');
        });

        it('formats LLLL as full stand-alone month', () => {
            const f = DateTimeFormatter.ofPattern('LLLL').withLocale(Locale.ENGLISH);
            expect(LocalDate.of(2026, 8, 30).format(f)).to.equal('August');
        });

        it('formats LLL as short stand-alone month', () => {
            const f = DateTimeFormatter.ofPattern('LLL').withLocale(Locale.ENGLISH);
            expect(LocalDate.of(2026, 8, 30).format(f)).to.equal('Aug');
        });
    });

    describe('withLocale', () => {

        it('creates a new DateTimeFormatter with the given locale', () => {
            const df = DateTimeFormatter.ISO_LOCAL_DATE;
            const localeDf = df.withLocale(Locale.US);
            expect(df.locale()).to.be.null;
            expect(df.withLocale(Locale.US)).to.eql(localeDf);
            expect(localeDf).to.not.eql(df);
            expect(localeDf.locale()).to.eql(Locale.US);
            expect(localeDf.withLocale(Locale.US)).to.equal(localeDf);
        });

        it('should parse new Date().toUTCString() format', () => {
            const df = DateTimeFormatter.ofPattern('EEE, dd MMM yyyy HH:mm:ss z').withLocale(Locale.ENGLISH);
            const z = ZonedDateTime.parse('Tue, 05 Oct 2021 17:08:24 GMT', df);
            expect(z.format(df)).to.equal('Tue, 05 Oct 2021 17:08:24 GMT');
            expect(z.zone().id()).to.equal('GMT');
            expect(z.toString()).to.equal('2021-10-05T17:08:24Z[GMT]');
        });

        it('should format/ parse with built-in formatter RFC_1123_DATE_TIME', () => {
            const df = DateTimeFormatter.RFC_1123_DATE_TIME;
            const z = ZonedDateTime.parse('Tue, 05 Oct 2021 17:08:24 GMT', df);
            expect(z.format(df)).to.equal('Tue, 05 Oct 2021 17:08:24 GMT');
            expect(z.zone()).to.equal(ZoneOffset.UTC);
            expect(z.toString()).to.equal('2021-10-05T17:08:24Z');
        });

        it('should parse a numeric offset with RFC_1123_DATE_TIME', () => {
            const df = DateTimeFormatter.RFC_1123_DATE_TIME;
            expect(ZonedDateTime.parse('Tue, 3 Jun 2008 11:05:30 +0200', df).toString()).to.equal('2008-06-03T11:05:30+02:00');
            expect(ZonedDateTime.parse('Tue, 03 Jun 2008 11:05:30 -0730', df).toString()).to.equal('2008-06-03T11:05:30-07:30');
            expect(OffsetDateTime.parse('3 Jun 2008 11:05 +0000', df).toString()).to.equal('2008-06-03T11:05Z');
        });

        it('should format the offset, not the zone id, with RFC_1123_DATE_TIME', () => {
            const df = DateTimeFormatter.RFC_1123_DATE_TIME;
            expect(ZonedDateTime.parse('2008-06-03T11:05:30+02:00[Europe/Berlin]').format(df)).to.equal('Tue, 03 Jun 2008 11:05:30 +0200');
            expect(ZonedDateTime.parse('2008-06-03T11:05:30Z[UTC]').format(df)).to.equal('Tue, 03 Jun 2008 11:05:30 GMT');
            expect(OffsetDateTime.parse('2008-06-03T11:05:30-07:30').format(df)).to.equal('Tue, 03 Jun 2008 11:05:30 -0730');
        });
    });
});
