import {ReactNode, Reducer, useCallback, useEffect, useReducer, useRef} from "react";
import {Actions, appReducer, AppState, initialState, Modals, selectedTickets, ticketKey} from "../utils/state.ts";
import {Contacts, FilmAPI, IFilmAPI, Movie} from "../utils/api.ts";
import {API_URL, CDN_URL} from "../utils/constants.ts";
import {Button} from "../components/Button/Button.tsx";

const flow : Record<Modals, { next: Modals | null, prev: Modals | null }> = {
    'schedule': { next: 'places', prev: null },
    'places': { next: 'basket', prev: 'schedule' },
    'basket': { next: 'contacts', prev: 'places' },
    'contacts': { next: 'success', prev: 'basket' },
    'success': { next: null, prev: null }
};

export function useAppState() {
    const [state, dispatch] = useReducer<Reducer<AppState, Actions>>(appReducer, initialState);

    const api = useRef<IFilmAPI>(new FilmAPI(
        CDN_URL,
        API_URL
    ));

    const preview = state.films.find(film => film.id === state.selectedFilm);
    const session = state.schedule.find(session => session.id === state.selectedSession);
    const selected = selectedTickets(state);
    const basket = state.basket.map(ticket => ({
        id: ticketKey(ticket),
        place: `${ticket.row} ряд, ${ticket.seat} место`,
        price: `${ticket.price}₽`,
        session: `${state.films.find(film => film.id === ticket.film)?.title ?? ''} · ${ticket.day} ${ticket.time}`
    }));

    const setFilms = useCallback((items: Movie[]) => {
        dispatch({ type: 'setFilms', payload: items });
    }, []);

    const handleApiError = useCallback((error: unknown, fallback: string) => {
        const message = typeof error === 'string' && error.trim()
            ? error
            : fallback;

        dispatch({ type: 'setError', payload: message });
    }, []);

    const setSelectedFilm = (id: string) => dispatch({ type: 'selectFilm', payload: id });
    const selectSession = (id: string) => dispatch({ type: 'selectSession', payload: id });
    const selectPlace = (place: string) => dispatch({ type: 'addToBasket', payload: place });
    const removeTicket = (key: string) => dispatch({ type: 'removeFromBasket', payload: key });
    const closeModal = () => dispatch({ type: 'closeModal' });
    const setContacts = (contacts: Contacts) => dispatch({ type: 'setContacts', payload: contacts });

    const orderTickets = () => {
        dispatch({ type: 'clearError' });

        return api.current.orderTickets({
            email: state.contacts.email,
            phone: state.contacts.phone,
            tickets: state.basket
        }).then(() => {
            dispatch({ type: 'clearBasket' });
            dispatch({ type: 'openModal', payload: 'success' });
        }).catch((error: unknown) => {
            handleApiError(
                error,
                'Не удалось оформить заказ. Попробуйте ещё раз.'
            );
        });
    };

    const go = (direction: 'next' | 'prev') => () => {
        if (state.modal) {
            const next = flow[state.modal][direction];
            if (next === 'places' && !session) return closeModal();
            if (next) dispatch({ type: 'openModal', payload: next });
            else dispatch({ type: 'closeModal' });
        }
    };

    const getAction = () => {
        const actions: Record<Modals, ReactNode | null> = {
            'schedule': <Button
                label={"Выбрать места"}
                onClick={go('next')}
                disabled={!session}
            />,
            'places': <Button
                label={"В корзину"}
                onClick={go('next')}
                disabled={selected.length === 0}
            />,
            'basket': <Button
                label={"Оформить заказ"}
                onClick={go('next')}
                disabled={state.basket.length === 0}
            />,
            'contacts': <Button
                label={"Оплатить"}
                onClick={orderTickets}
                disabled={!state.contacts.email || !state.contacts.phone}
            />,
            'success': null
        };

        return actions[state.modal!];
    };

    const handleOpenBasket = () => {
        dispatch({ type: 'openModal', payload: 'basket' });
    };
    const handleOpenFilm = () => {
        const film = state.selectedFilm;
        if (film) {
            dispatch({ type: 'clearError' });

            return api.current.getFilmSchedule(film)
                .then(items => dispatch({ type: 'setSchedule', film, payload: items }))
                .catch((error: unknown) => {
                    handleApiError(
                        error,
                        'Не удалось загрузить расписание. Попробуйте ещё раз.'
                    );
                });
        }
    };

    useEffect(() => {
        let active = true;
        dispatch({ type: 'clearError' });

        api.current.getFilms()
            .then((items) => {
                if (active) setFilms(items);
            })
            .catch((error: unknown) => {
                if (active) {
                    handleApiError(
                        error,
                        'Не удалось загрузить фильмы. Проверьте подключение и обновите страницу.'
                    );
                }
            });

        return () => {
            active = false;
        };
    }, [handleApiError, setFilms]);

    return {
        state,
        data: {
            preview,
            session,
            selected,
            basket
        },
        handlers: {
            setSelectedFilm,
            selectSession,
            selectPlace,
            removeTicket,
            closeModal,
            setContacts,
            handleOpenBasket,
            handleOpenFilm,
            getAction,
            go
        }
    };
}