# jyotishcalc

Compute Vedic charts, dashas, yogas, transits and marriage matches from birth details. jyotishcalc is a local forwarding client for the hosted MCP service at jagannatha-hora-359167915530.europe-west1.run.app: it answers `tools/list` on your own machine from the captured tool definitions and forwards every call to the service, returning the answers exactly as they come back.

## The tools

- **`generate_horoscope`** — Generate a Vedic (sidereal) birth horoscope from birth date, time and place. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_amsa_rulers`** — Return the amsa (fine sub-division) ruler for every point in the chart. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_arudha_padas`** — Return the arudha padas (the perceived/reflected sign of each house) for the divisional charts. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_ashtakavarga`** — Return the Ashtakavarga bindu (benefic point) scores for the chart, labelled by planet and sign. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_bhava_bala`** — Return the Bhava Bala (strength of the 12 houses/bhavas), labelled by house. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_chandra_arudhas`** — Return the chandra arudhas: the arudha sign for each of the 12 houses counted from the Moon (Chandra Lagna). Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_chara_karakas`** — Return the eight Jaimini chara (variable) karakas. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_dasha`** — Return a dasha (planetary period) timeline as a nested tree anchored on a date — past, present and future in ONE call. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_divisional_chart`** — Return ONE divisional (varga) chart for the birth. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_doshas`** — Return the standard dosha (planetary affliction) checks for the chart. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_gochara`** — Planetary transit (Gochara) snapshot for a given date vs the natal chart. Required: `date`, `time`, `latitude`, `longitude`, `timezone`, `target_date`.
- **`get_gochara_range`** — Raw transit (Gochara) details for EVERY day in a date range, in one call. Required: `date`, `time`, `latitude`, `longitude`, `timezone`, `from_date`, `to_date`.
- **`get_graha_arudhas`** — Return the graha arudhas: the arudha (reflected/perceived) sign for the Ascendant and for each of the nine grahas. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_house_varnadas`** — Return the varnada lagnas for the houses. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_longevity`** — Return the neutral unavailable section for the retired legacy longevity contract. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_longevity_reference`** — Return schema 1 natal D1 longevity_reference with engine revision, effective basis, the bounded BPHS-43 preliminary three-pair method and HPA-XIV strict positional checks. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_marriage_match`** — Check Vedic marriage compatibility between a couple. Required: `boy`, `girl`.
- **`get_muhurta`** — Find auspicious dates for an event across a date range (the system ranks the dates by classical rules). Required: `date`, `time`, `latitude`, `longitude`, `timezone`, `event_type`, `from_date`, `to_date`.
- **`get_nakshatra_pada`** — Return the birth (sidereal) nakshatra, nakshatra number, pada (quarter), nakshatra lord and degrees-within-nakshatra for every body in the chart: the Ascendant (lagna), the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu, plus the outer planets Uranus, Neptune and Pluto. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_other_bala`** — Return the additional planetary strength measures for the seven planets (Sun..Saturn). Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_planet_ingress`** — Sign-change (ingress) dates for one or more planets across a date range, retrograde-aware. Required: `from_date`, `to_date`.
- **`get_planetary_states`** — Return the dignity and motion state of the planets, grouped by condition. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_sahams`** — Return the sahams (Arabic parts / sensitive points) of the chart. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_saturn_transit`** — Return Saturn's Sade Sati and related transit windows for the chart, with dates. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_shad_bala`** — Return the Shadbala (six-fold strength) of the seven planets (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn), labelled by component and planet. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_special_lagnas`** — Return the special (derived) lagnas of the chart. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_sphutas`** — Return the sphutas (special computed sensitive points) of the chart. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_surya_arudhas`** — Return the surya arudhas: the arudha sign for each of the 12 houses counted from the Sun (Surya Lagna). Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_surya_siddhanta_chart`** — Classical Surya Siddhanta (generalized Makaranda) D-1 positions for a birth instant: the nine bodies with sign, degree, nakshatra, daily motion, sighra-kendra and retrograde flag, plus the SS lagna, the SS ayanamsa with its delta to whichever ayanamsa was requested, and the SS panchanga (tithi, p... Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_upagrahas`** — Return the upagrahas (shadowy sub-planets / calculated upagrahas) of the chart. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_vaiseshikamsa_bala`** — Return the Vaiseshikamsa Bala — the count of auspicious vargas (good divisional-chart dignities) each planet attains. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_vimsopaka_bala`** — Return the Vimsopaka Bala — each planet's strength based on the dignity (varga / amsa) it occupies across the divisional charts. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`get_yogas`** — Return every yoga (planetary combination) detected in the birth chart. Required: `date`, `time`, `latitude`, `longitude`, `timezone`.
- **`list_divisional_charts`** — List the 23 divisional (varga) charts available via 'get_divisional_chart'.

## Install and run

As an MCP server via npm:

```bash
npx -y @reneturcios/jyotishcalc mcp
```

MCP client configuration:

```json
{
  "mcpServers": {
    "jyotishcalc": {
      "command": "npx",
      "args": ["-y", "@reneturcios/jyotishcalc", "mcp"]
    }
  }
}
```

As a container:

```bash
docker run -i ghcr.io/cloudcorprecords/jyotishcalc
docker run --rm ghcr.io/cloudcorprecords/jyotishcalc generate_horoscope '<json-args>'
```

## CLI

One binary serves both the command line and the MCP server. Each tool is a subcommand taking a single JSON string with that tool's arguments:

```bash
jyotishcalc generate_horoscope '{"date":"test date","time":"test time","latitude":1,"longitude":1,"timezone":1}'
jyotishcalc get_amsa_rulers '{"date":"test date","time":"test time","latitude":1,"longitude":1,"timezone":1}'
jyotishcalc --version
```

Exit codes: `0` when the forwarded call succeeds, `1` when the upstream result is an error, and `2` for usage problems such as an unknown subcommand or a malformed JSON argument.

## Configuration

- `UPSTREAM_BASE_URL` — Overrides the upstream endpoint. The default is the pinned hosted endpoint, `https://jagannatha-hora-359167915530.europe-west1.run.app/mcp`. (The override variable is a reconstruction added by this rebuild.)

The upstream registry record declares no headers on its remote, so jyotishcalc sends no authentication header of any kind — the calls are keyless.

Upstream failures — a JSON-RPC error from the service, a non-2xx response, an unreadable body, or a request that fails outright — are reported to the caller as an error result whose text starts with `jyotishcalc error:`.

## How forwarding works

The first forwarded call opens a session: an `initialize` request (protocol version `2025-03-26`), followed by a `notifications/initialized` notification, then the `tools/call` itself. If the service answers the initialize request with an `Mcp-Session-Id` header, that value is carried on every later request, and the open session is reused for the rest of the process. Replies are accepted either as plain JSON or as server-sent events. Successful results pass through verbatim, including any `isError` flag and any extra fields the service includes. The full captured surface is 34 tools.

## Development

```bash
npm install
npm run build   # tsc -> dist/ (dist/cli.js is the bin)
npm test        # tsx --test test/*.test.ts — stubbed upstream, no network
npm run dev     # run the CLI from source
```

The test suite checks the served tool list against the captured fixture, exercises the session handshake and its reuse, asserts that no `Authorization` header is sent under any environment, and verifies that arguments go upstream untouched and results come back untouched.

## License

MIT — see `LICENSE`. Copyright (c) 2026 Rene Turcios.
