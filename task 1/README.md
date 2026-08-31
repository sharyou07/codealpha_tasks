# URL Shortener

A small Flask + Supabase URL shortener. Paste a long URL, get back a short
one, visiting the short link redirects you and counts the click.

```
Backend:  Flask (Python)
Database: Supabase (Postgres), via supabase-py
Frontend: plain HTML / CSS / JS, served by Flask
```

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com), sign in, and click **New project**.
2. Pick an organization, name, database password, and region, then wait for
   the project to finish provisioning (a minute or two).
3. Once it's ready, go to **Project Settings -> API**. You'll need two
   values from this page in step 3 below:
   - **Project URL** → `SUPABASE_URL`
   - **service_role** secret key → `SUPABASE_KEY` (see the RLS note below
     for why this app uses the service_role key rather than the anon key)

## 2. Create the `urls` table

1. In the Supabase dashboard, open **SQL Editor -> New query**.
2. Paste in the contents of [`schema.sql`](./schema.sql) from this project
   and click **Run**. It creates the table:

   | column        | type                     | notes                        |
   |---------------|--------------------------|-------------------------------|
   | id            | bigint, identity         | primary key                   |
   | short_code    | text, unique, not null   | unique index                  |
   | original_url  | text, not null           |                                |
   | created_at    | timestamptz              | defaults to `now()`           |
   | click_count   | integer                  | defaults to `0`                |

   and disables Row Level Security on it (see below).

### Row Level Security — the trade-off

Supabase enables Row Level Security (RLS) by default, which blocks all
access to a table until you write policies allowing it. This app talks to
Supabase **only from the Flask backend**, never from the browser, so there
are two reasonable setups:

- **Recommended (what `schema.sql` assumes): use the `service_role` key.**
  This key bypasses RLS entirely, so it doesn't actually matter whether RLS
  is enabled or disabled on `urls` — the backend can read/write regardless.
  The important thing is that the `service_role` key must **never** be sent
  to the browser or committed to source control; it lives only in your
  server's `.env` file. This is the setup `.env.example` and `app.py`
  expect.
- **Alternative: use the `anon` key.** The `anon` key *is* subject to RLS,
  so with RLS enabled and no policies, every request would be rejected.
  `schema.sql` disables RLS on `urls` so this works too — but note that the
  `anon` key is the same key used in public, browser-facing Supabase apps,
  so if it were ever exposed client-side, disabling RLS would mean *anyone*
  could read/write the table directly, bypassing this Flask app entirely.

Either way, keep whichever key you use out of version control (`.env` is
already covered by the `.gitignore` you should add — see below).

## 3. Set environment variables

```bash
cp .env.example .env
```

Then edit `.env` and fill in the two values from step 1:

```
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_KEY=your-service-role-key
```

`app.py` loads these via `python-dotenv`, so `.env` must sit next to
`app.py`. Add `.env` to a `.gitignore` if you put this project under
version control — it holds a secret key.

## 4. Install dependencies

Python 3.9+ recommended.

```bash
python -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## 5. Run the app

```bash
python app.py
```

Visit **http://localhost:5000** — paste a URL, click **Shorten**, and copy
the result. Visiting a short link (e.g. `http://localhost:5000/aB3xQ9`)
redirects to the original URL and increments its `click_count`.

## API

### `POST /api/shorten`

```bash
curl -X POST http://localhost:5000/api/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/some/very/long/path"}'
```

```json
{
  "short_code": "aB3xQ9",
  "short_url": "http://localhost:5000/aB3xQ9",
  "original_url": "https://example.com/some/very/long/path",
  "reused": false
}
```

`400` if `url` is missing, empty, or not a well-formed `http(s)` URL.
`500` if Supabase can't be reached or a query fails.

### `GET /<short_code>`

`302` redirect to the original URL and increments `click_count` if found;
otherwise a `404` page.

## Design decisions / edge cases

- **Empty input** — rejected with a 400 before any DB call, both server-side
  (`/api/shorten`) and client-side (the form won't submit an empty field).
- **Malformed URLs** — validated with `urllib.parse`: the scheme must be
  `http` or `https` and a network location (domain) must be present. Things
  like `not a url`, `ftp://example.com`, or `http://` alone are rejected
  with a clear error message.
- **Short code collisions** — codes are 6 random alphanumeric characters
  from Python's `secrets` module (62^6 ≈ 56 billion possibilities), but on
  the rare unique-constraint violation, the backend regenerates and retries
  the insert (up to 8 attempts) rather than failing the request.
- **Duplicate submissions of the same long URL** — the backend looks up
  `original_url` before inserting. If it's already been shortened, the
  **existing** short code is returned (with `"reused": true` in the
  response) instead of minting a new one. This keeps one stable short link
  per long URL and avoids bloating the table with redundant rows. The
  trade-off: if you specifically want a fresh, separate short code per
  submission (e.g. for tracking distinct campaigns), you'd need to change
  this lookup-first behavior to always insert.
- **Supabase connection/query errors** — every Supabase call is wrapped in
  a `try/except`; failures surface as a `500` with a readable message
  instead of a stack trace, both when creating a link and when resolving
  one.
- **Click-count updates failing** — if the `click_count` update errors out
  for some reason, the redirect still happens; a user shouldn't hit a dead
  end just because a counter increment failed.
- **Unknown short codes** — resolved with a friendly `404` page rather than
  a raw redirect error or a Flask traceback.

## Project structure

```
app.py               Flask app: routes, Supabase client, short code logic
templates/
  index.html          Main page (form + result)
  404.html            Shown for unknown short codes
static/
  style.css
  script.js
requirements.txt
.env.example
schema.sql            Run this in the Supabase SQL editor
README.md
```
