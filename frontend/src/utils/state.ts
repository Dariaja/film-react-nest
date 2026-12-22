import type {Contacts, Movie, Session, Ticket} from "./api.ts";

export type Modals = 'schedule' | 'places' | 'basket' | 'contacts' | 'success';

export interface AppState {
    films: Movie[];
    selectedFilm: string | null;
    schedule: Session[];
    selectedSession: string | null;
    basket: Ticket[];
    contacts: Contacts;
    modal: Modals | null;
    message: string;
    isError: boolean;
}

export type Actions =
    | { type: 'setFilms', payload: Movie[] }
    | { type: 'selectFilm', payload: string }
    | { type: 'setSchedule', film: string, payload: Session[] }
    | { type: 'selectSession', payload: string }
    | { type: 'addToBasket', payload: string }
    | { type: 'removeFromBasket', payload: string }
    | { type: 'setContacts', payload: Contacts }
    | { type: 'openModal', payload: Modals }
    | { type: 'closeModal' }
    | { type: 'setError', payload: string }
    | { type: 'clearError' }
    | { type: 'clearBasket' };

export const initialState: AppState = {
    films: [],
    selectedFilm: null,
    schedule: [],
    selectedSession: null,
    basket: [],
    contacts: {
        email: '',
        phone: ''
    },
    modal: null,
    message: '',
    isError: false
};

export function ticketKey({ film, session, row, seat }: Ticket): string {
    return [film, session, row, seat].join(':');
}

export function selectedTickets(state: AppState): Ticket[] {
    return state.basket.filter(ticket =>
        ticket.film === state.selectedFilm && ticket.session === state.selectedSession
    );
}

function removeTicket(state: AppState, key: string): AppState {
    return {
        ...state,
        basket: state.basket.filter(ticket => ticketKey(ticket) !== key)
    };
}

function toggleTicket(state: AppState, place: string): AppState {
    const session = state.schedule.find(item => item.id === state.selectedSession);
    if (!session || session.film !== state.selectedFilm) return state;

    const [row, seat] = place.split(':').map(Number);
    const ticket: Ticket = {
        film: session.film,
        session: session.id,
        daytime: session.daytime,
        day: session.day,
        time: session.time,
        row,
        seat,
        price: session.price
    };
    const key = ticketKey(ticket);
    if (state.basket.some(item => ticketKey(item) === key)) {
        return removeTicket(state, key);
    }
    if (session.taken.includes(place)) return state;
    return { ...state, basket: [...state.basket, ticket] };
}

const validateOrder = (state: AppState): AppState => {
    const errors = [];
    //validate email with regexp
    if (state.contacts.email && !/[^@ \t\r\n]+@[^@ \t\r\n]+\.[^@ \t\r\n]+/.test(state.contacts.email)) {
        errors.push('Некорректный email');
    }
    //validate phone with regexp
    if (state.contacts.phone && !/\+7\d{10}/.test(state.contacts.phone)) {
        errors.push('Некорректный телефон');
    }

    if (errors.length === 0) {
        return {
            ...state,
            message: '',
            isError: false
        };
    } else {
        return {
            ...state,
            message: errors.join('; '),
            isError: true
        };
    }
}

export function appReducer(state: AppState, action: Actions): AppState {
    switch (action.type) {
        case 'setError':
            return {
                ...state,
                message: action.payload,
                isError: true
            };
        case 'clearError':
            return {
                ...state,
                message: '',
                isError: false
            };
        case 'setFilms':
            return {
                ...state,
                films: action.payload,
                selectedFilm: action.payload[0]?.id ?? null,
                schedule: [],
                selectedSession: null
            };
        case 'selectFilm':
            if (state.selectedFilm === action.payload) return state;
            return {
                ...state,
                selectedFilm: action.payload,
                schedule: [],
                selectedSession: null
            };
        case 'setSchedule':
            if (action.film !== state.selectedFilm) return state;
            return {
                ...state,
                schedule: action.payload,
                selectedSession: action.payload.find(item => item.id === state.selectedSession)?.id ?? null,
                modal: 'schedule'
            };
        case 'selectSession':
            if (!state.schedule.some(item => item.id === action.payload)) return state;
            return { ...state, selectedSession: action.payload };
        case 'addToBasket': return toggleTicket(state, action.payload);
        case 'removeFromBasket': return removeTicket(state, action.payload);
        case 'setContacts':
            return validateOrder({
                ...state,
                contacts: action.payload
            });
        case 'openModal':
            return {
                ...state,
                modal: action.payload
            };
        case 'closeModal':
            return {
                ...state,
                modal: null
            };
        case 'clearBasket':
            return {
                ...state,
                selectedSession: null,
                basket: []
            };
    }
    return state;
}