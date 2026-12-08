/**
 * jyotishcalc core: a forwarding client for the hosted
 * MCP server at https://jagannatha-hora-359167915530.europe-west1.run.app/mcp.
 *
 * No data of the upstream service lives on this machine.
 * tools/list is answered from the literal definitions
 * below, which reproduce a live capture of the upstream
 * server word for word (name, title where captured,
 * description and inputSchema exactly as captured). A
 * tools/call travels upstream over a streamable-HTTP
 * JSON-RPC session: an initialize POST, a
 * notifications/initialized POST, then the tools/call
 * POST, carrying the Mcp-Session-Id response header on
 * later requests when the upstream issues one. The
 * session opens lazily on the first forwarded call and
 * is reused for the client's lifetime.
 *
 * The endpoint is pinned to https://jagannatha-hora-359167915530.europe-west1.run.app/mcp
 * and may be replaced with the UPSTREAM_BASE_URL
 * environment variable (that override is a labelled
 * reconstruction). The registry record declares NO
 * headers on the remote: no auth header is ever sent,
 * under any environment.
 *
 * A successful upstream result is returned exactly as
 * received, isError flag and extra fields included.
 * Failures — an upstream JSON-RPC error, a non-2xx
 * status, a body that cannot be parsed, or a fetch
 * that throws or times out — become an isError result
 * whose text begins with `jyotishcalc error:` (that
 * rendering is a labelled reconstruction). Replies may
 * be plain JSON or SSE (`data:` lines); the JSON-RPC
 * message whose id matches the request wins.
 */
import type {
  FetchFn,
  FetchResponseLike,
  ForwardDeps,
  ToolArgs,
  ToolDef,
  ToolResult,
} from "./types.js";

export const VERSION = "0.1.0";

export const DEFAULT_ENDPOINT_URL = "https://jagannatha-hora-359167915530.europe-west1.run.app/mcp";

export const DEFAULT_TIMEOUT_MS = 30000;

export const PROTOCOL_VERSION = "2025-03-26";

/* ------------------------------------------------------------------ */
/* Tool definitions (tools/list literals, verbatim from the live       */
/* capture in harness/fixtures/jyotishcalc-tools.json;        */
/* generated programmatically by parsing and re-serialising the        */
/* fixture JSON, never retyped)                                        */
/* ------------------------------------------------------------------ */

export const TOOL_DEFS: ToolDef[] = [
  {
    "name": "generate_horoscope",
    "title": "Birth Chart Summary",
    "description": "Generate a Vedic (sidereal) birth horoscope from birth date, time and place. Returns a summary (ascendant/lagna, Moon and Sun signs, birth nakshatras and padas); the Rashi (D-1) chart in 'rasi_chart' -- the ascendant and the nine grahas (Sun to Ketu), each with sign, degree within the sign, nakshatra and pada, plus the bhava house (equal 30° houses with the ascendant's degree at the middle of house 1, so a graha more than 15° from the ascendant's degree within its sign is one house off the plain sign count) and a retrograde flag for Mars to Saturn (these two only for the default house method and natal settings); the birth panchanga in 'calendar_info'; and the names of the other calculated sections. Call this first; later tools reuse the same cached chart for divisional charts, strengths, dashas and more. Data only -- no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_amsa_rulers",
    "title": "Amsa Rulers",
    "description": "Return the amsa (fine sub-division) ruler for every point in the chart. Each entry maps a point to its 'sign', 'longitude', 'division_index', 'amsa_index' and 'amsa_name' (the named amsa it falls in, e.g. Dhanadaa, Sukhadaa). Points covered include the Ascendant and planets (Sun..Pluto), the upagrahas (Kaala, Mrityu, Gulika, Maandi, Dhooma, etc.), the special lagnas (Bhava, Hora, Ghati, Vighati, Pranapada, Indu, Sree, Kunda, Bhrigu Bindu), the varnada lagnas (Varnada_Lagna, V2–V12) and the sphutas (TriSphuta, Beeja_Sphuta, Tithi_Sphuta, Yogi_Sphuta, etc.). Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_arudha_padas",
    "title": "Arudha Padas",
    "description": "Return the arudha padas (the perceived/reflected sign of each house) for the divisional charts. Each key is '<chart>-<pada name>' (e.g. 'D-1-Arudha Lagna (AL)', 'D-1-Dhanarudha (A2)', 'D-9-Upapada Lagna (UL)') and the value is the sign that pada falls in. The 12 padas per chart are Arudha Lagna (AL), Dhanarudha (A2), Bhatrarudha (A3), Matri Pada (A4), Mantra Pada (A5), Roga Pada (A6), Dara Pada (A7), Mrityu Pada (A8), Bhagya Pada (A9), Karma Pada (A10), Labha Pada (A11) and Upapada Lagna (UL). By default only the D-1 (Rasi) chart's 12 padas are returned. To get a different chart's 12 padas, set the optional 'varga' argument to EXACTLY one of these tokens (use this exact text, with the hyphen): D-1, D-2, D-3, D-4, D-5, D-6, D-7, D-8, D-9, D-10, D-11, D-12, D-16, D-20, D-24, D-27, D-30, D-40, D-45, D-60, D-81, D-108, D-144. Only one chart is returned per call. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        },
        "varga": {
          "type": "string",
          "enum": [
            "D-1",
            "D-2",
            "D-3",
            "D-4",
            "D-5",
            "D-6",
            "D-7",
            "D-8",
            "D-9",
            "D-10",
            "D-11",
            "D-12",
            "D-16",
            "D-20",
            "D-24",
            "D-27",
            "D-30",
            "D-40",
            "D-45",
            "D-60",
            "D-81",
            "D-108",
            "D-144"
          ],
          "description": "Optional. Send EXACTLY one enum token (e.g. 'D-1', 'D-9', 'D-10') to return only that chart's arudha padas. Omit to get the D-1 (Rasi) chart's arudha padas."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_ashtakavarga",
    "title": "Aṣṭakavarga",
    "description": "Return the Ashtakavarga bindu (benefic point) scores for the chart, labelled by planet and sign. 'binna_ashtaka_varga' (BAV) maps each of the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn and the Ascendant to its bindu count in every sign (Aries..Pisces, 0-8 each). 'samudhaya_ashtaka_varga' (SAV) is the combined total per sign across the seven planets (sums to 337); higher SAV signs are stronger. 'sodhita_ashtaka_varga' (SoAV) is that same BAV after Trikona and Ekaadhipatya sodhana — the reduced grid the pindas are actually computed from — keyed by planet Sun..Saturn (7 rows; the Ascendant has no reduced row). 'raasi_pindas', 'graha_pindas' and 'sodhya_pindas' give per-planet pinda totals (sodhya = raasi + graha), keyed by planet Sun..Saturn. Data only — no interpretation is added. (The detailed prastara contributor grid is not included.)",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_bhava_bala",
    "title": "Bhāva Bala (House Strength)",
    "description": "Return the Bhava Bala (strength of the 12 houses/bhavas), labelled by house. Keys are 'House 1' through 'House 12' (House 1 = Lagna/Ascendant bhava). Each house maps to 'total_virupas' (total bhava strength in virupas/shashtiamsas), 'rupas' (virupas / 60) and 'strength_ratio' (rupas divided by the required minimum — above 1 means the house meets the strength threshold). A higher value means a stronger house. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_chandra_arudhas",
    "title": "Chandra Arudhas (from Moon)",
    "description": "Return the chandra arudhas: the arudha sign for each of the 12 houses counted from the Moon (Chandra Lagna). Keys are 'chandra_arudha_house_1' through 'chandra_arudha_house_12'; each value is the zodiac sign of that house's arudha. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_chara_karakas",
    "title": "Chara Karakas (Jaimini)",
    "description": "Return the eight Jaimini chara (variable) karakas. Each role maps to the planet assigned to it, with that planet's sign and longitude. Roles: 'atma_karaka' (soul/self), 'amatya_karaka' (career/advisor), 'bhratri_karaka' (siblings), 'maitri_karaka' (friends/happiness), 'pitri_karaka' (father), 'putra_karaka' (children), 'jnaati_karaka' (relatives/obstacles) and 'data_karaka' (spouse). Each value has 'planet', 'sign' and 'longitude'. Roles are assigned by descending planetary longitude. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_dasha",
    "title": "Daśā Periods",
    "description": "Return a dasha (planetary period) timeline as a nested tree anchored on a date — past, present and future in ONE call. Works for BOTH planetary (graha) and sign (rasi) dasha systems; name the 'system' and the tool routes it automatically (default: vimsottari, anchored today, depth 3).\n\nEvery period node has the same shape: 'level' (maha/antar/pratyantar/sookshma), 'ruler' (planet for graha, sign for rasi), 'start', 'end' (YYYY-MM-DD) and 'relation' (past/current/future). The result carries 'dasha_type' ('graha'/'rasi'), 'system', 'as_of', 'depth', a ready-made 'current' summary (with a 'path' and 'current_period_ends'), the full 'maha_timeline', and the expanded 'current_maha' → 'current_antar' → 'current_pratyantar' branches (rasi systems have two levels, no pratyantar; level 4 'sookshma' is graha-only). To drill into a SPECIFIC period regardless of date, pass 'maha' (and optionally 'antar') as a ruler name — it returns under 'selected_maha'/'selected_antar'.\n\nThe full list of supported graha and rasi systems is the 'system' enum below. Set 'as_of_date' (YYYY-MM-DD, separate from birth 'date') to anchor on another time. Data only — no interpretation.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        },
        "system": {
          "type": "string",
          "enum": [
            "vimsottari",
            "ashtottari",
            "yogini",
            "shodasottari",
            "dwadasottari",
            "panchottari",
            "satabdika",
            "chaturaaseeti_sama",
            "shashtisama",
            "shattrimsa_sama",
            "dwisatpathi",
            "kaala",
            "buddhi_gathi",
            "naisargika",
            "aayu",
            "tara",
            "karaka",
            "tithi_ashtottari",
            "tithi_yogini",
            "karana_chaturaaseeti_sama",
            "saptharishi_nakshathra",
            "rasi_bhukthi_vimsottari",
            "yoga_vimsottari",
            "ashtaka_varga_planet",
            "ashtaka_varga_sign",
            "ashtaka_varga_pinda",
            "moola_graha",
            "rashmi",
            "narayana",
            "chara",
            "kendraadhi_rasi",
            "sudasa",
            "drig",
            "nirayana",
            "shoola",
            "kendraadhi_karaka",
            "lagnamsaka",
            "padhanadhamsa",
            "mandooka",
            "sthira",
            "tara_lagna",
            "brahma",
            "varnada",
            "yogardha",
            "navamsa",
            "paryaaya",
            "trikona",
            "kalachakra",
            "chakra",
            "sandhya_panchaka",
            "chathurvidha_utthara",
            "karaka_kendraadhi",
            "lagna_kendraadhi",
            "niryaana",
            "raashiyanka"
          ],
          "description": "Dasha system to use — any planetary (graha) or sign (rasi) system. Send EXACTLY one enum token. Defaults to 'vimsottari'."
        },
        "as_of_date": {
          "type": "string",
          "description": "Anchor date as YYYY-MM-DD. The tree is centred on the period active at this date. Defaults to today. (This is separate from the birth 'date'.)"
        },
        "depth": {
          "type": "integer",
          "minimum": 1,
          "maximum": 4,
          "description": "How many levels to expand for the active branch: 1=maha, 2=+antar, 3=+pratyantar, 4=+sookshma. Defaults to 3 for graha systems and 2 for rasi. Level 4 (sookshma) applies to graha systems only."
        },
        "maha": {
          "type": "string",
          "description": "Optional ruler name (planet for graha, sign for rasi) to expand a SPECIFIC maha regardless of date, e.g. 'Saturn'. Returned under 'selected_maha'. If the ruler occurs more than once, the occurrence nearest 'as_of_date' is used."
        },
        "antar": {
          "type": "string",
          "description": "Optional ruler name of an antar to expand inside the maha named in 'maha' (graha systems). Returned under 'selected_antar'. Requires 'maha' to be set."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_divisional_chart",
    "title": "Divisional Chart (Varga)",
    "description": "Return ONE divisional (varga) chart for the birth. The response maps each body (Ascendant, Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu, Uranus, Neptune, Pluto) to its position in that chart as {'sign': <zodiac sign>, 'longitude': <degrees in sign 0-30>}.\n\nHOW TO REQUEST: set the 'varga' argument to EXACTLY ONE of these tokens (use this exact text, including the hyphen — do not send names like 'Rasi' or 'Navamsa'):\n  D-1, D-2, D-3, D-4, D-5, D-6, D-7, D-8, D-9, D-10, D-11, D-12, D-16, D-20, D-24, D-27, D-30, D-40, D-45, D-60, D-81, D-108, D-144\nIf 'varga' is omitted, D-1 is returned.\n\nPick the token by the area being asked about:\n  D-1 general/body · D-2 wealth · D-3 siblings/courage · D-4 home/property · D-5 fame/power · D-6 health/enemies · D-7 children · D-8 longevity · D-9 marriage/dharma & overall strength · D-10 career · D-11 gains · D-12 parents · D-16 vehicles/luxuries · D-20 spirituality · D-24 education · D-27 general strength · D-30 misfortunes/character · D-40 maternal legacy · D-45 paternal legacy/conduct · D-60 past-life karma · D-81 finer marriage · D-108 finer/spiritual · D-144 lineage.\nIf an unrecognised value is sent, the response returns the list of valid tokens. Data only — no interpretation is included. (Call 'list_divisional_charts' first if you want to browse the menu.)",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        },
        "varga": {
          "type": "string",
          "enum": [
            "D-1",
            "D-2",
            "D-3",
            "D-4",
            "D-5",
            "D-6",
            "D-7",
            "D-8",
            "D-9",
            "D-10",
            "D-11",
            "D-12",
            "D-16",
            "D-20",
            "D-24",
            "D-27",
            "D-30",
            "D-40",
            "D-45",
            "D-60",
            "D-81",
            "D-108",
            "D-144"
          ],
          "description": "The divisional chart to return. Send EXACTLY one of the enum tokens, e.g. 'D-9' for marriage (navamsa) or 'D-10' for career (dasamsa). Defaults to 'D-1' if omitted."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_doshas",
    "title": "Doshas",
    "description": "Return the standard dosha (planetary affliction) checks for the chart. The result maps each dosha name to the engine's text on whether the combination is present in this horoscope and the reasoning behind it. Doshas covered: Kala Sarpa Dosha, Manglik Dosha, Pitru Dosha, Guru Chandala Dosha, Ganda Moola Dosha, Kalathra Dosha, Ghata Dosha and Shrapit Dosha. The text may contain light HTML markup (e.g. <br>). It is the engine's classical reference text for astrologer interpretation; some entries quote traditional outcome statements (for example about marriage) -- present those as classical sayings, not as predictions about this person.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_gochara",
    "title": "Transit Snapshot (Gochara)",
    "description": "Planetary transit (Gochara) snapshot for a given date vs the natal chart. Returns that day's panchanga (vara, tithi+rikta, nakshatra, yoga, karana, paksha), muhurta windows (sunrise/sunset, Abhijit plus a clean Abhijit with Rahu/Gulika/Yamaganda overlap removed, and the avoid windows), all 9 planets (sign, degree, nakshatra/pada, retrograde, combust, house from Moon and Lagna, Ashtakavarga bindus, Gochara-phala favourable/Vedha), and the native's Tara Bala (Moon/Sun/Lagna), Chandra Bala and Sade Sati. Also returns the transit moment's D-1 (Rasi) and D-9 (Navamsa) charts under 'transit_charts' — each planet plus the Ascendant with sign and longitude. Rahu/Ketu use the Mean node by default; pass node_type='true' for True nodes. Data only — no verdict.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        },
        "target_date": {
          "type": "string",
          "description": "Target date YYYY-MM-DD"
        },
        "target_time": {
          "type": "string",
          "description": "Target time HH:MM:SS (default local noon)"
        },
        "include": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Enrichment sections: 'ashtakavarga', 'gochara_phala', 'transit_charts' (default all three). Pass [] for lean."
        },
        "node_type": {
          "type": "string",
          "enum": [
            "mean",
            "true"
          ],
          "description": "Rahu/Ketu node: 'mean' (default) or 'true'."
        },
        "event_place": {
          "type": "string",
          "description": "Event place name (optional; defaults to birth place)"
        },
        "event_latitude": {
          "type": "number",
          "description": "Event latitude (optional)"
        },
        "event_longitude": {
          "type": "number",
          "description": "Event longitude (optional)"
        },
        "event_timezone": {
          "type": "number",
          "description": "Event timezone offset from UTC (optional)"
        },
        "event_elevation": {
          "type": "number",
          "description": "Event elevation in metres (optional)"
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone",
        "target_date"
      ]
    }
  },
  {
    "name": "get_gochara_range",
    "title": "Transit Range (Gochara)",
    "description": "Raw transit (Gochara) details for EVERY day in a date range, in one call. For the 'AI decides' flow: returns the full per-day snapshot (panchanga, muhurta windows incl. clean Abhijit, all 9 planets, Ashtakavarga, Gochara-phala/Vedha, and the native's Tara/Chandra bala and Sade Sati) with NO scoring or 'best date' selection — you reason and decide. Natal reference computed once. Range capped at 60 days. Use get_muhurta instead if you want the system to rank dates by rules.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        },
        "from_date": {
          "type": "string",
          "description": "Range start YYYY-MM-DD"
        },
        "to_date": {
          "type": "string",
          "description": "Range end YYYY-MM-DD (max 60 days)"
        },
        "time_of_day": {
          "type": "string",
          "description": "Time used per day (default local noon)"
        },
        "include": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Enrichment sections (default all). Pass [] for lean per-day output."
        },
        "event_place": {
          "type": "string",
          "description": "Event place name (optional; defaults to birth place)"
        },
        "event_latitude": {
          "type": "number",
          "description": "Event latitude (optional)"
        },
        "event_longitude": {
          "type": "number",
          "description": "Event longitude (optional)"
        },
        "event_timezone": {
          "type": "number",
          "description": "Event timezone offset from UTC (optional)"
        },
        "event_elevation": {
          "type": "number",
          "description": "Event elevation in metres (optional)"
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone",
        "from_date",
        "to_date"
      ]
    }
  },
  {
    "name": "get_graha_arudhas",
    "title": "Graha Arudhas",
    "description": "Return the graha arudhas: the arudha (reflected/perceived) sign for the Ascendant and for each of the nine grahas. Keys are 'Ascendant_arudha', 'Sun_arudha', 'Moon_arudha', 'Mars_arudha', 'Mercury_arudha', 'Jupiter_arudha', 'Venus_arudha', 'Saturn_arudha', 'Rahu_arudha' and 'Ketu_arudha'; each value is the zodiac sign of that arudha. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_house_varnadas",
    "title": "House Varnadas",
    "description": "Return the varnada lagnas for the houses. Keys are 'V1', 'V2' … 'V12' (the varnada for each house); each value has its 'sign' and 'longitude'. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_longevity",
    "title": "Longevity legacy availability",
    "description": "Return the neutral unavailable section for the retired legacy longevity contract. Use get_longevity_reference for versioned natal reference data and explicit source coverage.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_longevity_reference",
    "title": "Longevity source reference",
    "description": "Return schema 1 natal D1 longevity_reference with engine revision, effective basis, the bounded BPHS-43 preliminary three-pair method and HPA-XIV strict positional checks. Normally 8 of 20 checks are evaluated; 12 are not evaluated under this source profile. Each check is matched, not_matched, not_evaluated or unavailable, with explicit coverage. Unknown states are not absence. Matches, counts, preliminary classes and separate yoga names must not be interpreted as lifespan, death, effects or a combined assessment. Counteractions are not evaluated. No age estimate or verdict is provided.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_marriage_match",
    "title": "Marriage Compatibility (Guṇa Milan)",
    "description": "Check Vedic marriage compatibility between a couple. Unlike the other tools, this needs TWO births: 'boy' and 'girl', each an object with date (YYYY-MM-DD), time (HH:MM:SS), latitude, longitude and timezone. Returns: 'summary' (headline North score/36 + rating, South matched/10 + rating, and Manglik flags for each); 'north_indian' (Ashtakoota — the 8 kootas Varna/Vasiya/Gana/Dina-Tara/Yoni/Raasi-Adhipathi/Raasi/Naadi each with score, max, category names and quality, the 4 additional poruthams, and overall total_score/36 + percentage + rating); 'south_indian' (the 10 Porutham booleans + matched count + rating); 'boy'/'girl' (nakshatra, pada, raasi); 'boy_dosha_data'/'girl_dosha_data' (mars/sun/saturn/rahu_ketu/total dosha scores — mars_dosha>0 means Manglik); and 'beeja_rasi'/'kshetra_rasi'. By default both systems are returned; set 'system' to 'north' or 'south' to get just one. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "boy": {
          "type": "object",
          "description": "Boy / groom's birth details.",
          "properties": {
            "date": {
              "type": "string",
              "description": "Boy / groom's birth date, YYYY-MM-DD (e.g. 1990-08-20)"
            },
            "time": {
              "type": "string",
              "description": "Boy / groom's birth time, 24h HH:MM:SS (e.g. 14:30:00)"
            },
            "latitude": {
              "type": "number",
              "description": "Boy / groom's birth-place latitude in decimal degrees"
            },
            "longitude": {
              "type": "number",
              "description": "Boy / groom's birth-place longitude in decimal degrees"
            },
            "timezone": {
              "type": "number",
              "description": "Boy / groom's timezone offset from UTC in hours, e.g. 5.5"
            },
            "place": {
              "type": "string",
              "description": "Optional birth-place name (cosmetic only)."
            }
          },
          "required": [
            "date",
            "time",
            "latitude",
            "longitude",
            "timezone"
          ]
        },
        "girl": {
          "type": "object",
          "description": "Girl / bride's birth details.",
          "properties": {
            "date": {
              "type": "string",
              "description": "Girl / bride's birth date, YYYY-MM-DD (e.g. 1990-08-20)"
            },
            "time": {
              "type": "string",
              "description": "Girl / bride's birth time, 24h HH:MM:SS (e.g. 14:30:00)"
            },
            "latitude": {
              "type": "number",
              "description": "Girl / bride's birth-place latitude in decimal degrees"
            },
            "longitude": {
              "type": "number",
              "description": "Girl / bride's birth-place longitude in decimal degrees"
            },
            "timezone": {
              "type": "number",
              "description": "Girl / bride's timezone offset from UTC in hours, e.g. 5.5"
            },
            "place": {
              "type": "string",
              "description": "Optional birth-place name (cosmetic only)."
            }
          },
          "required": [
            "date",
            "time",
            "latitude",
            "longitude",
            "timezone"
          ]
        },
        "system": {
          "type": "string",
          "enum": [
            "both",
            "north",
            "south"
          ],
          "description": "Which match system to return: 'both' (default), 'north' (North Indian Ashtakoota / 36 points) or 'south' (South Indian 10 Porutham)."
        }
      },
      "required": [
        "boy",
        "girl"
      ]
    }
  },
  {
    "name": "get_muhurta",
    "title": "Muhūrta (Auspicious Timing)",
    "description": "Find auspicious dates for an event across a date range (the system ranks the dates by classical rules). Scores each day by vara, nakshatra, tithi, paksha and the native's Tara Bala / Chandra Bala / Sade Sati, per the event's rule table, returning candidates sorted by a deterministic score (with breakdown + weights), the Abhijit / clean best-window and the Rahu/Gulika/Yamaganda avoid-windows. A failed mandatory rule caps the score. event_type is one of: griha_pravesha_own, griha_pravesha_rented, travel_prayana, vehicle_purchase, business_shop_opening, property_purchase_registration. Data only — the caller writes the recommendation. (Use get_gochara_range instead to get raw per-day details and decide yourself.)",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        },
        "event_type": {
          "type": "string",
          "enum": [
            "griha_pravesha_own",
            "griha_pravesha_rented",
            "travel_prayana",
            "vehicle_purchase",
            "business_shop_opening",
            "property_purchase_registration"
          ],
          "description": "Event to find a date for"
        },
        "from_date": {
          "type": "string",
          "description": "Scan start YYYY-MM-DD"
        },
        "to_date": {
          "type": "string",
          "description": "Scan end YYYY-MM-DD (max 90 days)"
        },
        "day_part_resolution_minutes": {
          "type": "integer",
          "description": "Time-of-day granularity (5-60)"
        },
        "respect_inauspicious_windows": {
          "type": "boolean",
          "description": "Report Rahu/Gulika/Yamaganda avoid windows"
        },
        "event_place": {
          "type": "string",
          "description": "Event place name (optional; defaults to birth place)"
        },
        "event_latitude": {
          "type": "number",
          "description": "Event latitude (optional)"
        },
        "event_longitude": {
          "type": "number",
          "description": "Event longitude (optional)"
        },
        "event_timezone": {
          "type": "number",
          "description": "Event timezone offset from UTC (optional)"
        },
        "event_elevation": {
          "type": "number",
          "description": "Event elevation in metres (optional)"
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone",
        "event_type",
        "from_date",
        "to_date"
      ]
    }
  },
  {
    "name": "get_nakshatra_pada",
    "title": "Nakshatra & Pada",
    "description": "Return the birth (sidereal) nakshatra, nakshatra number, pada (quarter), nakshatra lord and degrees-within-nakshatra for every body in the chart: the Ascendant (lagna), the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu, plus the outer planets Uranus, Neptune and Pluto. Each entry contains: 'nakshatra' (one of the 27 nakshatras, e.g. Bharani, Magha, Ashwini), 'nakshatra_number' (1-27), 'pada' (1-4, the quarter of the nakshatra), 'nakshatra_lord' (the planet ruling that nakshatra) and 'degrees_in_nakshatra' (0-13.333, the body's position within the nakshatra). Data only — no interpretation is included.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_other_bala",
    "title": "Other Bala",
    "description": "Return the additional planetary strength measures for the seven planets (Sun..Saturn). Contains 'harsha_bala' (joy/positional strength), 'pancha_vargeeya_bala' (five-source compound strength), 'dwadhasa_vargeeya_bala' (twelve-source strength), 'ishta_phala' (benefic result, 0-60) and 'kashta_phala' (malefic result, 0-60). Ishta phala is the square root of (uchcha bala x cheshta bala) and kashta phala the square root of ((60 - uchcha bala) x (60 - cheshta bala)), following B.V. Raman's Graha and Bhava Balas; they are independent measures and do NOT sum to 60. Each is a map of planet name to its value. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_planet_ingress",
    "title": "Planet Ingress (Sign Changes)",
    "description": "Sign-change (ingress) dates for one or more planets across a date range, retrograde-aware. Returns every sidereal sign change (default planets: the slow movers Saturn/Jupiter/Rahu/Ketu), including retrograde back-out and re-entry, each flagged forward/retrograde and with 'final_settling' marking the last crossing of each boundary in the window. Use for 'when does Saturn/Jupiter change sign' timing. Data only. Range capped at ~5 years.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "planets": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Planet names; default Saturn/Jupiter/Rahu/Ketu"
        },
        "from_date": {
          "type": "string",
          "description": "Range start YYYY-MM-DD"
        },
        "to_date": {
          "type": "string",
          "description": "Range end YYYY-MM-DD (max ~5 years)"
        },
        "timezone": {
          "type": "number",
          "description": "Offset for crossing dates (default UTC)"
        },
        "ayanamsa_mode": {
          "type": "string",
          "description": "Ayanamsa mode (default LAHIRI)"
        }
      },
      "required": [
        "from_date",
        "to_date"
      ]
    }
  },
  {
    "name": "get_planetary_states",
    "title": "Planetary States (retrograde, combust, dignity)",
    "description": "Return the dignity and motion state of the planets, grouped by condition. Each field is a list of planet names: 'retrograde_planets' (planets in retrograde motion), 'combusted_planets' (too close to the Sun / combust), 'exalted_planets' (in their sign of exaltation), 'debilitated_planets' (in their sign of debilitation/fall), 'own_sign_planets' (in a sign they rule), 'friend_sign_planets' (in a friendly planet's sign) and 'enemy_sign_planets' (in an enemy planet's sign). A planet absent from all lists is in a neutral sign. Data only — no interpretation is included.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_sahams",
    "title": "Sahams (Arabic Parts)",
    "description": "Return the sahams (Arabic parts / sensitive points) of the chart. The result maps each saham name to its computed zodiacal position, formatted as sign + degrees, minutes and seconds (e.g. 'Gemini 28° 47’ 58\"'). Includes the full set such as Punya, Vidya, Yasas, Mitra, Vivaha, Putra, Karma, Roga, Mrithyu and the rest. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_saturn_transit",
    "title": "Saturn Transit (Sade Sati)",
    "description": "Return Saturn's Sade Sati and related transit windows for the chart, with dates. 'sadeSati' holds the ~7.5-year Sade Sati periods two ways: 'degreeBased' (Saturn within ±45° of the natal Moon) and 'signBased' (Saturn in the 12th/1st/2nd signs from the Moon, each split into phase1/phase2/phase3 with sign, house and start/end dates); it also reports 'moonDegree' and 'moonSign'. 'moonTransits' and 'ascendantTransits' give Saturn's transit periods over the Moon and Ascendant, and 'ascendantDegree'/'ascendantSign' give the reference Ascendant. Each period has startDate, endDate and a description. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_shad_bala",
    "title": "Ṣaḍbala (Planetary Strength)",
    "description": "Return the Shadbala (six-fold strength) of the seven planets (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn), labelled by component and planet. The six source components are 'sthana_bala' (positional), 'kala_bala' (temporal), 'dig_bala' (directional), 'cheshta_bala' (motional), 'naisargika_bala' (natural) and 'drik_bala' (aspectual). It also returns 'total_virupas' (summed strength in virupas/shashtiamsas), 'total_rupas' (virupas / 60) and 'strength_ratio' (total rupas divided by the required minimum — a ratio above 1 means the planet meets the strength threshold). Each component maps planet name to its value. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_special_lagnas",
    "title": "Special Lagnas",
    "description": "Return the special (derived) lagnas of the chart. Each lagna maps to its 'sign' and 'longitude'. Includes 'pranapada_lagna', 'indu_lagna', 'bhrigu_bindhu_lagna', 'sree_lagna', 'kunda_lagna', 'bhava_lagna', 'hora_lagna', 'ghati_lagna' and 'vighati_lagna'. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_sphutas",
    "title": "Sphuṭas (Sensitive Points)",
    "description": "Return the sphutas (special computed sensitive points) of the chart. The result maps each sphuta name to its zodiacal position, formatted as sign + degrees, minutes and seconds (e.g. 'Scorpio 21° 18’ 7\"'). Includes Tri Sphuta, Chatur Sphuta, Pancha Sphuta, Prana Sphuta, Deha Sphuta, Mrityu Sphuta, Sookshma Tri Sphuta, Beeja Sphuta (male fertility point), Kshetra Sphuta (female fertility point), Tithi Sphuta, Yoga Sphuta, Rahu Tithi Sphuta, Yogi Sphuta and Avayogi Sphuta. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_surya_arudhas",
    "title": "Surya Arudhas (from Sun)",
    "description": "Return the surya arudhas: the arudha sign for each of the 12 houses counted from the Sun (Surya Lagna). Keys are 'surya_arudha_house_1' through 'surya_arudha_house_12'; each value is the zodiac sign of that house's arudha. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_surya_siddhanta_chart",
    "title": "Surya Siddhanta Chart (SSS)",
    "description": "Classical Surya Siddhanta (generalized Makaranda) D-1 positions for a birth instant: the nine bodies with sign, degree, nakshatra, daily motion, sighra-kendra and retrograde flag, plus the SS lagna, the SS ayanamsa with its delta to whichever ayanamsa was requested, and the SS panchanga (tithi, paksha, nakshatra with pada, yoga, karana, vara, sunrise and sunset). Calibrated against the Jagannatha Hora desktop Surya Siddhanta mode. Every other tool stays Drik, and this tool does not change them. Names in this section are always English regardless of the language field, and epoch.vaara is the civil-midnight weekday. Data only — no verdict.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_upagrahas",
    "title": "Upagrahas (Sub-planets)",
    "description": "Return the upagrahas (shadowy sub-planets / calculated upagrahas) of the chart. Each upagraha maps to its 'sign' and 'longitude'. Includes dhuma, vyatipaata, parivesha, indrachaapa, upaketu, kaala, mrityu, artha_praharaka, yama_ghantaka, gulika and maandi. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_vaiseshikamsa_bala",
    "title": "Vaiśeṣikāṃśa Bala",
    "description": "Return the Vaiseshikamsa Bala — the count of auspicious vargas (good divisional-chart dignities) each planet attains. The result is a list of four entries, one per classical weighting scheme (Shadvarga=6 charts, Sapthavarga=7, Dashavarga=10, Shodashavarga=16). Each entry maps the planets (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Raagu, Kethu) to a string of the form 'AmsaName\\n(vargas)\\ncount' — e.g. 'Vyanjanaamsa\\n(D1/D3/D12)\\n3' meaning the amsa dignity name, the divisional charts contributing, and the integer count of good vargas. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_vimsopaka_bala",
    "title": "Vimśopaka Bala",
    "description": "Return the Vimsopaka Bala — each planet's strength based on the dignity (varga / amsa) it occupies across the divisional charts. The result is a list of four entries, one per classical weighting scheme (Shadvarga=6 charts, Sapthavarga=7, Dashavarga=10, Shodashavarga=16). Each entry maps the planets (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Raagu, Kethu) to a string of the form 'AmsaName\\n(vargas)\\nscore' — e.g. 'Kimsukaamsa\\n(D2/D30)\\n9.2' meaning the amsa dignity name, the divisional charts contributing, and the numeric Vimsopaka score (out of 20). Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "get_yogas",
    "title": "Yogas",
    "description": "Return every yoga (planetary combination) detected in the birth chart. The result has two parts. 'summary' gives counts: 'total_yogas_found', 'total_yogas_possible', 'total_raja_yogas_found', 'total_raja_yogas_possible'. 'yoga_list' maps each detected yoga's key (e.g. nipuna_yoga, kedaara_yoga, amala_yoga) to a 4-element list: [chart it was found in (e.g. 'D1'), the yoga's display name, the condition/definition that formed it, and the effect/result it gives]. All detected yogas are included. Data only — no interpretation is added.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "description": "Birth date in YYYY-MM-DD format, e.g. 1985-06-15"
        },
        "time": {
          "type": "string",
          "description": "Birth time in 24h HH:MM:SS format, e.g. 10:30:00"
        },
        "latitude": {
          "type": "number",
          "description": "Birth-place latitude in decimal degrees, e.g. 13.0827"
        },
        "longitude": {
          "type": "number",
          "description": "Birth-place longitude in decimal degrees, e.g. 80.2707"
        },
        "timezone": {
          "type": "number",
          "description": "Timezone offset from UTC in hours, e.g. 5.5 for IST"
        },
        "place": {
          "type": "string",
          "description": "Optional birth-place name (cosmetic only)."
        },
        "gender": {
          "type": "string",
          "enum": [
            "male",
            "female"
          ],
          "description": "Optional. A few classical yogas are defined by gender -- Mahabhagya's rule is gender x day/night x odd/even signs. Supply it when known; when omitted those yogas are left out of the result rather than computed against an assumed gender."
        }
      },
      "required": [
        "date",
        "time",
        "latitude",
        "longitude",
        "timezone"
      ]
    }
  },
  {
    "name": "list_divisional_charts",
    "title": "Divisional Charts — Catalog",
    "description": "List the 23 divisional (varga) charts available via 'get_divisional_chart'. Returns, for each chart, the 'request_as' value to pass as the 'varga' argument (e.g. 'D-9'), its 'name' (e.g. Navamsa) and 'purpose' (what life area it analyses — marriage, career, children, etc.). Use this to choose the right chart for a question, then call 'get_divisional_chart' with that varga. Takes no birth details. Data only — no interpretation is included.",
    "inputSchema": {
      "type": "object",
      "properties": {},
      "required": []
    }
  }
];

export const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** Whether `name` belongs to the captured surface. */
export function isKnownTool(name: string): boolean {
  return TOOL_NAMES.includes(name);
}

/* ------------------------------------------------------------------ */
/* Forwarding client                                                   */
/* ------------------------------------------------------------------ */

function errorResult(detail: string): ToolResult {
  return {
    content: [{ type: "text", text: `jyotishcalc error: ${detail}` }],
    isError: true,
  };
}

function rpcErrorMessage(error: unknown): string {
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message !== "") return message;
    return JSON.stringify(error);
  }
  return String(error);
}

/**
 * Read a JSON-RPC response body, tolerating SSE framing.
 * Returns the message whose id matches `expectedId` when
 * present, otherwise the last parseable message, otherwise
 * null when nothing in the body parses.
 */
export function parseRpcBody(
  text: string,
  expectedId?: number,
): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const candidates: Record<string, unknown>[] = [];
  const tryPush = (payload: string): void => {
    try {
      const parsed: unknown = JSON.parse(payload);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        candidates.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Not a JSON payload; skip this candidate.
    }
  };
  if (trimmed.includes("data:")) {
    for (const line of trimmed.split("\n")) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice("data:".length).trim();
      if (payload !== "" && payload !== "[DONE]") tryPush(payload);
    }
  } else {
    tryPush(trimmed);
  }
  if (candidates.length === 0) return null;
  if (expectedId !== undefined) {
    const match = candidates.find((c) => c.id === expectedId);
    if (match !== undefined) return match;
  }
  return candidates[candidates.length - 1];
}

async function defaultFetch(
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
): Promise<FetchResponseLike> {
  return fetch(url, init) as unknown as FetchResponseLike;
}

/**
 * A forwarding client holding a single upstream session,
 * opened lazily on first use and reused from then on
 * (for the process lifetime in the MCP server, or for a
 * single invocation in the CLI).
 */
export class JyotishcalcClient {
  private readonly deps: ForwardDeps;
  private sessionId: string | null = null;
  private ready = false;
  private sessionPromise: Promise<void> | null = null;
  private idCounter = 0;

  constructor(deps: ForwardDeps = {}) {
    this.deps = deps;
  }

  private fetchFn(): FetchFn {
    return this.deps.fetchFn ?? defaultFetch;
  }

  private endpointUrl(): string {
    if (this.deps.url && this.deps.url.trim() !== "") return this.deps.url.trim();
    const raw = (this.deps.env ?? process.env).UPSTREAM_BASE_URL;
    if (raw && raw.trim() !== "") return raw.trim();
    return DEFAULT_ENDPOINT_URL;
  }

  private timeoutMs(): number {
    if (typeof this.deps.timeoutMs === "number" && this.deps.timeoutMs > 0) {
      return this.deps.timeoutMs;
    }
    return DEFAULT_TIMEOUT_MS;
  }

  private nextId(): number {
    this.idCounter += 1;
    return this.idCounter;
  }

  private async post(
    body: unknown,
    withSession: boolean,
  ): Promise<FetchResponseLike> {
    // The registry record declares NO headers on the remote:
    // no Authorization (or any other auth) header is ever sent.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (withSession && this.sessionId !== null) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      return await this.fetchFn()(this.endpointUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureSession(): Promise<void> {
    if (this.ready) return;
    if (this.sessionPromise === null) {
      this.sessionPromise = (async () => {
        const initId = this.nextId();
        const initRes = await this.post(
          {
            jsonrpc: "2.0",
            id: initId,
            method: "initialize",
            params: {
              protocolVersion: PROTOCOL_VERSION,
              capabilities: {},
              clientInfo: { name: "jyotishcalc", version: VERSION },
            },
          },
          false,
        );
        const sessionId = initRes.headers.get("mcp-session-id");
        if (sessionId) this.sessionId = sessionId;
        const initText = await initRes.text();
        const initParsed = parseRpcBody(initText, initId);
        if (initParsed !== null && initParsed.error) {
          throw new Error(rpcErrorMessage(initParsed.error));
        }
        if (initRes.status < 200 || initRes.status >= 300) {
          throw new Error(`HTTP ${initRes.status}`);
        }
        if (initParsed === null && initText.trim() !== "") {
          throw new Error("malformed response");
        }
        const initializedRes = await this.post(
          { jsonrpc: "2.0", method: "notifications/initialized" },
          true,
        );
        try {
          await initializedRes.text();
        } catch {
          // Nothing needed from the notification response body.
        }
        this.ready = true;
      })();
    }
    try {
      await this.sessionPromise;
    } catch (err) {
      this.sessionPromise = null;
      this.sessionId = null;
      throw err;
    }
  }

  /** Forward one tool call; upstream failures come back as isError results. */
  async callTool(name: string, args: ToolArgs): Promise<ToolResult> {
    try {
      await this.ensureSession();
    } catch (err) {
      return errorResult(err instanceof Error ? err.message : String(err));
    }

    const callId = this.nextId();
    let callRes: FetchResponseLike;
    try {
      callRes = await this.post(
        {
          jsonrpc: "2.0",
          id: callId,
          method: "tools/call",
          params: { name, arguments: args ?? {} },
        },
        true,
      );
    } catch (err) {
      return errorResult(
        `request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const parsed = parseRpcBody(await callRes.text(), callId);
    if (parsed !== null && parsed.error) {
      return errorResult(rpcErrorMessage(parsed.error));
    }
    if (callRes.status < 200 || callRes.status >= 300) {
      return errorResult(`HTTP ${callRes.status}`);
    }
    if (parsed === null) return errorResult("malformed response");
    const result = parsed.result as ToolResult | undefined;
    if (result === undefined || result === null || typeof result !== "object") {
      return errorResult("malformed response");
    }
    // Hand the upstream result back exactly as received.
    return result;
  }
}

/** Build a forwarding client; tests inject a fake fetch and env through deps. */
export function createClient(deps: ForwardDeps = {}): JyotishcalcClient {
  return new JyotishcalcClient(deps);
}

/** One-shot helper: a fresh client for a single call (the CLI path). */
export async function callTool(
  name: string,
  args: ToolArgs,
  deps: ForwardDeps = {},
): Promise<ToolResult> {
  return new JyotishcalcClient(deps).callTool(name, args);
}
