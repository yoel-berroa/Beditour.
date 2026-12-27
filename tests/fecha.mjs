// Fechas para el cliente: en inglés con el mes en letras; los demás idiomas y el propietario, DD/MM/AAAA.
import assert from 'node:assert/strict';
import {day} from '../.github/beditours-notifications/fecha.ts';
assert.equal(day('2027-01-02','en'),'Jan 2, 2027');
assert.equal(day('2027-12-31T04:00:00Z','en'),'Dec 31, 2027');
for(const l of [undefined,'es','fr','pt','it','de'])assert.equal(day('2027-01-02',l),'02/01/2027');
assert.equal(day(null,'en'),'');
console.log('Fechas del cliente OK');
