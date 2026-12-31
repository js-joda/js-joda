/*
 * @copyright (c) 2017, Philipp Thuerwaechter & Pattrick Hueper
 * @license BSD-3-Clause (see LICENSE.md in the root directory of this source tree)
 */

import { expect } from 'chai';
import { DateTimeFormatter, LocalDate, YearMonth, ZonedDateTime } from '@js-joda/core';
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

        it('formats LLLL yyyy with the nominative month in russian (#764)', () => {
            const f = DateTimeFormatter.ofPattern('LLLL yyyy').withLocale(Locale.RUSSIAN);
            expect(LocalDate.of(2024, 1, 10).format(f)).to.equal('январь 2024');
            expect(YearMonth.parse('январь 2024', f).toString()).to.equal('2024-01');
        });

        it('formats d MMMM yyyy with the genitive month in russian (#764)', () => {
            const f = DateTimeFormatter.ofPattern('d MMMM yyyy').withLocale(Locale.RUSSIAN);
            expect(LocalDate.of(2024, 1, 10).format(f)).to.equal('10 января 2024');
            expect(LocalDate.parse('10 января 2024', f).toString()).to.equal('2024-01-10');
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
            expect(z.zone().id()).to.equal('GMT');
            expect(z.toString()).to.equal('2021-10-05T17:08:24Z[GMT]');
        });
    });
});
