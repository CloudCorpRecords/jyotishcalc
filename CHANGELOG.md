# Changelog

## 0.1.0 (2026-12-08)

- First release: a forwarding client for the hosted com.jagannathahora/vedic-astrology MCP server (v1.0.2). All captured tools are answered locally for tools/list, and every tools/call is forwarded upstream over a streamable-HTTP JSON-RPC session (initialize, notifications/initialized, tools/call, honouring the Mcp-Session-Id header when the upstream issues one).
- Tools: `generate_horoscope`, `get_amsa_rulers`, `get_arudha_padas`, `get_ashtakavarga`, `get_bhava_bala`, `get_chandra_arudhas`, `get_chara_karakas`, `get_dasha`, `get_divisional_chart`, `get_doshas`, `get_gochara`, `get_gochara_range`, `get_graha_arudhas`, `get_house_varnadas`, `get_longevity`, `get_longevity_reference`, `get_marriage_match`, `get_muhurta`, `get_nakshatra_pada`, `get_other_bala`, `get_planet_ingress`, `get_planetary_states`, `get_sahams`, `get_saturn_transit`, `get_shad_bala`, `get_special_lagnas`, `get_sphutas`, `get_surya_arudhas`, `get_surya_siddhanta_chart`, `get_upagrahas`, `get_vaiseshikamsa_bala`, `get_vimsopaka_bala`, `get_yogas`, `list_divisional_charts` — the full captured surface, 34 of 34 tools.
- Upstream results pass through verbatim, including the isError flag; upstream failures surface as `jyotishcalc error:` text results.
- One bin serves the CLI (one subcommand per tool, plus `--version`) and the stdio MCP server (`mcp` subcommand). The registry record declares no headers on the remote, so no auth header is ever sent.
