/*
 * @copyright (c) 2017, Philipp Thuerwaechter & Pattrick Hueper
 * @license BSD-3-Clause (see LICENSE.md in the root directory of this source tree)
 */
import { expect } from 'chai';
import { availableLocales } from 'cldr-data/availableLocales.json';

import './_init';

import Locale from '../src/Locale';

describe('Locale', () => {
    it('should return set language, country, localeString', () => {
        const locale = new Locale('language', 'country', 'localeString');
        expect(locale.language()).to.eql('language');
        expect(locale.country()).to.eql('country');
        expect(locale.localeString()).to.eql('localeString');
    });

    it('should return set calculated localeString if not set', () => {
        let locale = new Locale('language', 'country');
        expect(locale.localeString()).to.eql('language-country');
        locale = new Locale('language');
        expect(locale.localeString()).to.eql('language');
    });

    it('should compare locales correctly', () => {
        const locale = new Locale('language', 'country');
        const locale2 = new Locale('language', 'country');
        const fakeLocale = {
            localeString() {
                return 'language-country';
            }
        };
        expect(locale.equals(locale2)).to.be.true;
        expect(locale.equals(null)).to.be.false;
        expect(locale.localeString()).to.eql(fakeLocale.localeString());
        expect(locale.equals(fakeLocale)).to.be.false;
    });

    it('should have constants that refer to a locale of cldr-data', () => {
        // 'no' and 'nn' are not in the modern locales of cldr-data
        const names = Object.keys(Locale)
            .filter((name) => Locale[name] instanceof Locale && !['NORWEGIAN', 'NORWEGIAN_NYNORSK'].includes(name));
        expect(names).to.contain('ENGLISH');
        names.forEach((name) => {
            expect(availableLocales, name).to.contain(Locale[name].localeString());
        });
    });
});
