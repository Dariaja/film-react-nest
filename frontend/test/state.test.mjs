import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { appReducer, initialState, selectedTickets, ticketKey } from '../src/utils/state.ts';

const schedule = ['morning', 'evening'].map((id, i) => ({
    id, film: 'A', hall: '1', rows: 5, seats: 10, price: 350, taken: ['2:3'],
    daytime: `2024-06-30T${i ? '18' : '10'}:00:00+03:00`,
    day: '30 июня', time: i ? '18:00' : '10:00'
}));

function select(state, id) {
    return appReducer(state, { type: 'selectSession', payload: id });
}

function toggle(state, place = '1:1') {
    return appReducer(state, { type: 'addToBasket', payload: place });
}

function start() {
    const state = appReducer(initialState, { type: 'selectFilm', payload: 'A' });
    return select(appReducer(state, {
        type: 'setSchedule', film: 'A', payload: schedule
    }), 'morning');
}

describe('Корзина', () => {
    it('сохраняет одинаковое кресло на двух сеансах и выделяет только текущее', () => {
        const evening = select(toggle(start()), 'evening');
        assert.deepEqual(selectedTickets(evening), []);
        const state = toggle(evening);
        assert.deepEqual(state.basket.map(item => item.session), ['morning', 'evening']);
        assert.deepEqual(selectedTickets(state), [state.basket[1]]);
    });

    it('повторный выбор снимает только билет текущего сеанса', () => {
        const state = toggle(select(toggle(start()), 'evening'));
        assert.deepEqual(toggle(state).basket, [state.basket[0]]);
    });

    it('удаляет из корзины конкретный билет независимо от открытого сеанса', () => {
        const state = toggle(select(toggle(start()), 'evening'));
        const [first, second] = state.basket;
        const next = appReducer(state, { type: 'removeFromBasket', payload: ticketKey(first) });
        assert.deepEqual(next.basket, [second]);
    });

    it('не добавляет занятое место', () => {
        assert.deepEqual(toggle(start(), '2:3').basket, []);
    });
});

describe('Выбор фильма и расписания', () => {
    it('смена фильма очищает выбор сеанса и сохраняет билеты', () => {
        const state = toggle(start());
        const next = appReducer(state, { type: 'selectFilm', payload: 'B' });
        assert.equal(next.selectedSession, null);
        assert.deepEqual(next.schedule, []);
        assert.deepEqual(next.basket, state.basket);
        assert.deepEqual(selectedTickets(next), []);
    });

    it('игнорирует запоздалый ответ для другого фильма', () => {
        const state = appReducer(initialState, { type: 'selectFilm', payload: 'B' });
        assert.equal(appReducer(state, { type: 'setSchedule', film: 'A', payload: schedule }), state);
    });

    it('при обновлении оставляет только существующий сеанс', () => {
        const state = appReducer(start(), { type: 'setSchedule', film: 'A', payload: schedule });
        assert.equal(state.selectedSession, 'morning');
        const next = appReducer(state, { type: 'setSchedule', film: 'A', payload: schedule.slice(1) });
        assert.equal(next.selectedSession, null);
        assert.equal(select(next, 'morning').selectedSession, null);
    });
});
