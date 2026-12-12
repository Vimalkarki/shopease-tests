# ShopEase Tests

Automated tests for the **ShopEase** online store, built with [Playwright](https://playwright.dev) (JavaScript),
Gherkin scenarios (`playwright-bdd`), and Allure reporting.

The tests cover the web UI and the REST API. They run against a ShopEase app that is **started separately**,
the same way a real QA environment is deployed and maintained by someone else.

## Prerequisites

| Tool    | Version                      | Needed for                     |
| ------- | ---------------------------- | ------------------------------ |
| Node.js | 22 or newer (tested with 24) | Running the tests              |
| Git     | any recent version           | Cloning the repository         |
| Java    | 17 or newer                  | Allure reports only (optional) |

Check your versions:

```powershell
node -v
git --version
java -version
```

## 1. Start the app first

The tests do **not** start the application. ShopEase must already be running at
**http://localhost:3000** before you run any test.

1. Get the ShopEase app from `<C:\Windows\System32\cmd.exe>` and open a terminal in its folder.
2. Start it (Node 22.13 or newer is required by the app):

   ```powershell
   node server.js
   ```

3. Open http://localhost:3000. You should see the product list. Leave this terminal open.

If the app is not running, every test fails with `ECONNREFUSED` or `ERR_CONNECTION_REFUSED`. That means
"the app is down", not "the tests are broken".

Note: the app keeps its data while it runs. Restart it to get a fresh database.

## 2. Set up the tests

Run these in a **second** terminal, in this project's folder:

```powershell
git clone https://github.com/Vimalkarki/shopease-tests.git
cd shopease-tests
copy .env.example .env
npm install
npx playwright install chromium
```

| Step                              | Why                                                                                  |
| --------------------------------- | ------------------------------------------------------------------------------------ |
| `copy .env.example .env`          | Creates your private settings file. `.env` is ignored by Git and is never committed. |
| `npm install`                     | Installs Playwright, the Gherkin plugin, and the Allure reporter                     |
| `npx playwright install chromium` | Downloads the browser Playwright controls (large download, done once)                |

## 3. Run the tests

```powershell
npm run test:smoke      # smoke tests only (fast check that the basics work)
npm test                # all tests
```

Both commands first generate the Gherkin tests (`bddgen`) and clear old Allure results.

Other useful commands:

```powershell
npx playwright test --grep @api               # API tests only
npm run test:smoke -- --headed                # watch the browser (the "--" is required)
npm run test:smoke -- --ui                    # Playwright UI mode, best for learning and debugging
npx playwright test --list                    # list tests without running them
```

To run on all browsers (Chromium, Firefox, WebKit, and two mobile devices):

```powershell
$env:ALL_BROWSERS=1; npx bddgen; npx playwright test; Remove-Item Env:ALL_BROWSERS
```

You may also need `npx playwright install` (without a browser name) once for the extra browsers.

### What a normal result looks like

As of Sprint 0 the suite has **13 tests**: **12 pass and 1 is skipped**.

The skipped test checks that test-only endpoints are **disabled**. It is meant for staging or production,
so it is skipped on `local` by design. Any other skip, or any failure, needs investigating.

### Tags

| Tag           | Meaning                                                   |
| ------------- | --------------------------------------------------------- |
| `@smoke`      | Critical paths, about 10 tests, run on every pull request |
| `@regression` | Full automated suite                                      |
| `@api`        | API tests                                                 |
| `@US-xxx`     | Links the test to a Jira user story                       |

## 4. Reports

**Playwright report** (best for debugging a failure: steps, screenshots, traces):

```powershell
npm run report:playwright
```

**Allure report** (best for trends and sharing; needs Java):

```powershell
npx allure generate allure-results --clean -o allure-report
npx allure open allure-report
```

## Project structure

```
.
├── config/        which environment to test (reads TEST_ENV from .env)
├── data/          expected UI texts and constants (one place to update wording)
├── features/      Gherkin scenarios (business-readable tests)
├── fixtures/      ready-made objects passed to tests: api, catalogPage, newUser
├── helpers/       API client and unique test data generator
├── pages/         page objects (every locator lives here, never in tests)
├── steps/         code behind each Gherkin sentence
├── tests/
│   ├── api/       API tests (plain Playwright)
│   └── smoke/     app health checks
├── .env.example   template for your private .env file
├── .prettierrc    code style settings
└── playwright.config.js   browsers, retries, reporters, base URL
```

Generated folders (`node_modules/`, `.features-gen/`, `playwright-report/`, `test-results/`,
`allure-results/`, `allure-report/`) are ignored by Git and safe to delete.

## Conventions

- **Never push to `main`.** It is protected. All changes arrive through a pull request.
- **Branch names:** `type/TICKET-short-description`, all lowercase, for example `feature/US-101-registration-tests`.
  Types: `feature/`, `fix/`, `chore/`, `docs/`.
- **Commit messages** start with the ticket ID, for example `US-101: add duplicate email scenario`.
- **Run `npm run format` before every commit.** `npm run format:check` shows problems without changing files.
- **Locators belong in `pages/`.** Tests and steps call page objects and contain no selectors.
- **Each test creates its own data.** Tests must not depend on each other or on leftover data.
- **No fixed waits.** Use Playwright's auto-waiting assertions. `waitForTimeout` is not allowed.
- **Expected texts live in `data/messages.js`**, not inside tests.

## Troubleshooting

| Symptom                                                        | Likely cause and fix                                                                      |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `ECONNREFUSED` or `ERR_CONNECTION_REFUSED`                     | The app is not running. Start it (section 1).                                             |
| `Port 3000 already in use` when starting the app               | An older copy is still running. Close it.                                                 |
| `Unknown TEST_ENV`                                             | A typo in `.env`. Valid values: `local`, `ci`, `qa`, `staging`.                           |
| `createBdd() should use 'test' extended from "playwright-bdd"` | `fixtures/index.js` must build `test` from `playwright-bdd`, not from `@playwright/test`. |
| Gherkin tests missing from the run                             | Run `npx bddgen` first, or use `npm test` / `npm run test:smoke`, which do it for you.    |
| `npm run format:check` fails                                   | Run `npm run format`, review the changes with `git diff`, then commit.                    |

## Known issues

- The default GitHub Actions workflow in `.github/workflows/` fails: the pipeline has no running app to test against
  and does not run `bddgen`. A proper pipeline is planned in **QA-005**.
