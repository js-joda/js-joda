import { expect } from 'chai';

import '../_init';

import { IsoFields, LocalDate, LocalTime, TemporalField, TemporalUnit, UnsupportedTemporalTypeException } from '../../src/js-joda';

describe('js-joda IsoFields', () => {
    describe('rangeRefinedBy', () => {
        for (const field of [IsoFields.QUARTER_OF_YEAR, IsoFields.WEEK_BASED_YEAR]) {
            it(`rejects ${field} on a time without a date`, () => {
                expect(() => LocalTime.NOON.range(field)).to.throw(UnsupportedTemporalTypeException);
            });

            it(`returns the full ${field} range on a date`, () => {
                expect(LocalDate.of(2024, 2, 29).range(field)).to.eql(field.range());
            });
        }
    });

    describe('toString', () => {
        it('returns a string', () => {
            for (const field of allIsoFields()) {
                expect(field.toString()).to.be.string;
            }
            for (const field of allIsoUnits()) {
                expect(field.toString()).to.be.string;
            }
        });
    });
});

function allIsoFields() {
    const fields = [];
    for (const key in IsoFields) {
        if (
            Object.prototype.hasOwnProperty.call(IsoFields, key) &&
            IsoFields[key] instanceof TemporalField
        ) {
            fields.push(IsoFields[key]);
        }
    }
    return fields;
}

function allIsoUnits() {
    const fields = [];
    for (const key in IsoFields) {
        if (
            Object.prototype.hasOwnProperty.call(IsoFields, key) &&
            IsoFields[key] instanceof TemporalUnit
        ) {
            fields.push(IsoFields[key]);
        }
    }
    return fields;
}
