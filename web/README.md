# Running the web panel

Start the backend and register the first OWNER using the instructions in the [repository README](../README.md). In `web/`, run `npm ci` followed by `npm run dev -- --port 5173 --strictPort`. Open http://localhost:5173 and sign in. The JWT stays in memory, so refreshing the page requires a new login.

For a remote API, set `VITE_API_BASE_URL` to its HTTPS base URL including `/api/v1` before starting Vite or building. See `web/.env.example`. Include the exact web origin in the backend's `APP_CORS_ORIGINS`. Run `npm run build` to produce `web/dist/`. Configure the static host to serve `index.html` for Vue Router history routes.

## Browser verification

On a Jenkins agent with JDK 25, Node/npm and Chrome installed, run the following from the repository root. Selenium Manager resolves ChromeDriver on first use. An offline agent needs a compatible driver provisioned beforehand.

```sh
(cd web && npm ci)
(cd server && ./mvnw -B -ntp clean verify -Pe2e)
```

On Windows use `npm.cmd ci` in `web`, then `.\mvnw.cmd -B -ntp clean verify -Pe2e` in `server`. The profile runs the existing tests and adds headless Chrome tests, each with a fresh browser and tenant. The suite builds Vue into a temporary directory, starts Spring on a random loopback port with an in-memory H2 database, and allows the Vite origin on port 4175. Concurrent jobs on the same host can select a free frontend port with `-De2e.webPort=4176`. Use `-De2e.headless=false` for a visible browser. Jenkins can collect JUnit XML from `server/target/surefire-reports/TEST-*.xml` and `server/target/failsafe-reports/TEST-*.xml`.
