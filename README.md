# FILM!

Киноафиша на React, NestJS и PostgreSQL. Пользователь выбирает фильм и сеанс, видит доступные места и оформляет заказ.

## Демонстрация проекта

- [Открыть приложение FILM!](http://film-dariaja.nomorepartiessite.ru/)
- [API — список фильмов](http://api.film-dariaja.nomorepartiessite.ru/api/afisha/films/)

Приложение развёрнуто на виртуальной машине Yandex Cloud.
Для запуска сервисов используется Docker Compose.
Nginx раздаёт статические файлы фронтенда и проксирует запросы к бэкенду.
Сборка и публикация Docker-образов в GitHub Container Registry автоматизированы с помощью GitHub Actions.

## Локальный запуск с Docker Compose

1. Скопируйте корневой `.env.example` в `.env`. В PowerShell используйте `Copy-Item .env.example .env`, если файла ещё нет. Задайте разные пароли для PostgreSQL и pgAdmin. При работе с существующим томом сохраните исходные учётные данные.
2. Запустите из корня проекта команды ниже.

```sh
docker compose config --quiet
docker compose up -d --build
docker compose ps -a
```

- [Сайт](http://localhost/) и [список фильмов](http://localhost/api/afisha/films/) доступны через Nginx.
- [pgAdmin](http://127.0.0.1:8080/) принимает логин и пароль из `PGADMIN_EMAIL` и `PGADMIN_PASSWORD`. Для подключения к PostgreSQL внутри сети Compose укажите хост `database`, порт `5432`, базу `films`, логин `DATABASE_USERNAME` и пароль `DATABASE_PASSWORD`.
- Контейнер `frontend` переносит сборку в общий том и завершается с кодом 0. Nginx читает этот том и проксирует запросы к API и изображениям. Перезапуск фронтенда предусмотрен при сбое копирования.
- В PostgreSQL при создании пустого тома последовательно выполняются `backend/test/prac.init.sql`, `prac.films.sql` и `prac.shedules.sql`. В каталоге появятся 6 фильмов и 54 сеанса. Если данные уже есть, повторно загружать SQL не нужно.
- `docker compose down` останавливает проект с сохранением именованных томов.

## Конфигурация

Корневой `.env` задаёт настройки Compose. Сервисы получают только нужные им переменные. Внутренний порт бэкенда 3000 и пути `/api/afisha`, `/content/afisha` согласованы с Nginx и сборкой Vite. Для настройки логов доступны `LOG_FORMAT=dev`, `json` и `tskv`. После изменения настроек примените `docker compose up -d` и проверьте `docker compose logs --tail=30 backend`.

Для запуска без Docker используйте примеры в `backend/.env.example` и `frontend/.env.example`. Укажите доступную локальную PostgreSQL и выполните три SQL-файла в указанном порядке для пустой БД. Выполните `npm ci` в обеих папках. В отдельных терминалах запустите `npm run start:dev` из `backend` и `npm run dev` из `frontend`.

## Проверки

```sh
cd backend
npm ci
npm run lint
npm test -- --runInBand
npm run test:e2e -- --runInBand
npm run build
cd ../frontend
npm ci
npm test
npm run lint
npm run build
```

Для тестов фронтенда используйте Node.js 22.6+ из ветки 22 или Node.js 24. Они проверяют выбор сеанса и работу корзины.

Юнит-тесты бэкенда проверяют логгеры, выбор формата и делегирование вызовов контроллерами. HTTP-тесты используют NestJS, Supertest и тестовый репозиторий в памяти. Проверка записи в PostgreSQL выполняется отдельно при бронировании через сайт.

## Публикация и сервер

GitHub Actions запускает `Publish Film images` при push в `main` и `deploy`. После успешных проверок образы frontend, backend и nginx публикуются в GHCR с тегами `latest` и SHA коммита. На сервере выбирается конкретный SHA.

Для первой установки на чистой Ubuntu 24.04 используйте `deploy/install.sh` с правами root. Первый аргумент — полный SHA опубликованной версии, второй — адрес сайта со схемой без завершающего слеша. Для новой ВМ в Yandex Cloud скрипт `deploy/prepare-cloud.sh` принимает SHA, запрашивает открытый SSH-ключ и домен и готовит файл метаданных для cloud-init. Скрипты рассчитаны на публичные образы и репозиторий Dariaja/film-react-nest.

Установщик создаёт каталог `/opt/film`, переносит конфигурацию без секций локальной сборки и создаёт закрытый файл окружения с уникальными паролями. Пароли в Git и метаданные не записываются. Для проверки на ВМ выполните следующие команды.

```sh
cd /opt/film
sudo docker compose ps -a
sudo docker compose logs --tail=30 backend
```

Для обновления образов той же конфигурации измените `IMAGE_TAG` в серверном файле `.env` на SHA опубликованной сборки и выполните `sudo docker compose pull`, затем `sudo docker compose up -d --no-build`. Если изменился сам Compose, обновите и его серверную копию. Доступ к pgAdmin на сервере ограничен локальным интерфейсом. Для подключения с компьютера используйте SSH-туннель.
