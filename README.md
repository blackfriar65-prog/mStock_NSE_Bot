# mStock Render Dual Engine Bot

Separate deployable mStock version of the NSE Dual Engine Bot.

## What This Version Does

- Uses mStock Type A API.
- Generates the daily access token automatically using backend-only TOTP.
- Serves the Trading Engine + Investment Engine UI from the same Node service.
- Exposes `/healthz` for Render and UptimeRobot.
- Starts feed without manual login popups after the backend has valid mStock secrets.

## Important Security Note

`MSTOCK_TOTP_SECRET` is the long base32 secret from the authenticator setup, not the 6-digit code. Store it only in Render environment variables. Do not commit it to GitHub.

## Local Run

```bash
cp .env.example .env
# Fill MSTOCK_API_KEY and MSTOCK_TOTP_SECRET in .env
npm start
```

Open:

```text
http://localhost:3011
```

## Render Deploy

1. Push this folder as a GitHub repo.
2. Create a Render Web Service from the repo, or use `render.yaml`.
3. Add secret env vars in Render:

```text
MSTOCK_API_KEY
MSTOCK_TOTP_SECRET
MSTOCK_AUTO_LOGIN=true
```

4. Set UptimeRobot monitor to:

```text
https://YOUR-RENDER-SERVICE.onrender.com/healthz
```

## Current Adapter Status

Equity/Nifty 500 universe, session automation, REST quote polling, index endpoint, and SSE UI feed are wired.

F&O option contract discovery is scaffolded from script master. Option-chain execution still needs final endpoint mapping for your mStock subscription type before live option trades should be enabled.

## mStock Docs Used

- API root and token validity: https://tradingapi.mstock.com/docs/v1/Introduction/
- TOTP session generation: https://tradingapi.mstock.com/docs/v1/typeA/User/
- Quotes/instruments: https://tradingapi.mstock.com/docs/v1/typeA/market-quote-and-instrument/
- Market data websocket: https://tradingapi.mstock.com/docs/v1/typeA/market-data/
