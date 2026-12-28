# docker-counter

The code of the FaberSolus video **Docker: How to Run Your Program on Another Computer**: a small Node.js program that counts visits and keeps them in PostgreSQL. Here you take it all the way: build an image, run it, move it to another computer, update it and go back.

You need [Docker](https://docs.docker.com/get-started/get-docker/) with Compose. Node.js is not needed: it is inside the image.

## Try it on your computer

```sh
git clone https://github.com/alphaoflogic-ua/docker-counter
cd docker-counter
cp .env.example .env
docker build -t fabersolus/counter:1.0.0 .
docker compose up -d
```

Open **http://localhost:3000** and reload the page: the number grows. Put your own password into `.env` before the first start, the database remembers it.

## Move it to another computer

The image goes through a registry, so you need an account in one, for example [Docker Hub](https://hub.docker.com). Below, `you` is your name there.

**On your computer.** In `compose.yaml` change the image of `counter` to `you/counter:1.0.0`, then:

```sh
docker login
docker build -t you/counter:1.0.0 .
docker push you/counter:1.0.0
```

If the processor of the other computer is different, for example Intel here and ARM there, name it: `docker build --platform linux/arm64 -t you/counter:1.0.0 .`

**On the other computer.** Install Docker, copy two files into an empty folder, `compose.yaml` and `.env`, and run in it:

```sh
docker compose up -d
```

Docker reads the file, downloads both images and runs them. There is no code and no Node.js on that computer. If your image is private, run `docker login` there first.

## Update and go back

1. Change something in `server.js`, then build and push it as `you/counter:1.1.0`.
2. On the other computer make a copy of the database: `docker compose exec -T db pg_dump -U postgres postgres > backup.sql`
3. Change the number in `compose.yaml` to `1.1.0` and run `docker compose pull`, then `docker compose up -d`.

To go back, put `1.0.0` into the file and run `docker compose up -d` again. The program goes back, the database does not: if the new version has changed the tables, they stay changed. That is what the copy is for. To put it back, start with an empty database (this removes the visits you have now):

```sh
docker compose down -v
docker compose up -d --wait db
docker compose exec -T db psql -U postgres postgres < backup.sql
docker compose up -d
```

## See it get up by itself

```sh
curl http://localhost:3000/crash
docker compose ps
```

The page `/crash` stops the program on purpose. `restart: unless-stopped` in `compose.yaml` brings it back in a second or so.

## Remove it

`docker compose down` removes the containers and keeps the visits. `docker compose down -v` removes the visits too.

## What each file is for

| File            | What it does                                                                     |
| --------------- | -------------------------------------------------------------------------------- |
| `Dockerfile`    | **Builds** the image: which Node.js, what to install, which code, how to start   |
| `compose.yaml`  | **Runs** the images: which ones, the port, the password, where the data is kept  |
| `.dockerignore` | What must not get into the image: `.env` with the password, `node_modules`       |
| `.env.example`  | A template for `.env`. The real `.env` is never committed                        |
| `server.js`     | The program itself                                                               |

## Not for production as it is

There is no HTTPS, port 3000 is open to everyone who can reach the computer, `/crash` lets anybody stop the program, and the program works with the database as its superuser.

## License

[MIT](LICENSE)
