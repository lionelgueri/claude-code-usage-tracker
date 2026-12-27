# Methodology

*Translated automatically from [methodologie.md](methodologie.md). The in-app "Méthodologie" tab shows the thresholds actually in force.*

## 1. The need
Claude Code can burn through a plan's limit fast: one session with a huge context is enough. The tool makes usage visible, explains its causes and says what to do, in order, before you hit the limit.

## 2. Architecture
- **One artifact, two uses.** Opened inside Claude (panel, browser, phone), it shows the data. Installed as an app from Claude Desktop (`desktop` capability, full access), it reads the disk and runs ccusage: it does the collecting.
- **Collection.** The app writes the collector (`src/collector.cjs`) to the system temp folder and runs it with Node. It returns a JSON of counters, which the page stores in the artifact database (`db` capability).
- **Several PCs.** Each PC writes its own documents (`machines/<pc>`, `conso/<pc>`, `sessions/<pc>`, `historique/<pc>_<year>`); the dashboard adds them up.
- **Frequency.** On opening, then every 60 minutes while the app is open (configurable), or on demand with "Refresh" from any device: the button leaves a request in the database, and the app open on each PC collects as soon as it is notified.

## 3. Sources
| Source | Location | Extracted |
|---|---|---|
| Session logs | `~/.claude/projects/*/*.jsonl` | Token counters, model, timestamp of each response; never the text |
| ccusage 20.1.4 | `npx`, telemetry off, `calculate` mode, public price list downloaded at each collection (nothing is sent; built-in list as fallback) | API-equivalent cost per day and model, 5-hour block, cost per session |
| Desktop metadata | `<Claude folder>/claude-code-sessions` | Title and archived status of each session |
| Sidebar sections | `<Claude folder>/claude_desktop_config.json` | Section of each session (internal format; falls back to folders) |

## 4. Metrics
- **API equivalent ($)**: what the same usage would cost at public API prices. Not a bill.
- **Week**: Monday to Sunday, local time. **Projection**: current week extrapolated from the elapsed share.
- **Pace**: projection ÷ average of the previous 4 full weeks.
- **Context**: tokens sent to the model at the last response (input + cache write and read), against the estimated window (200k or 1M).
- **Rebuilt context**: a response where more than half the context (at least 20k tokens) is rewritten to the cache.
- **Weighted units**: input 1, output 5, cache write 1.25, cache read 0.1, used to compare sessions and estimate savings.
- **Value drawn from the plan**: month's API equivalent ÷ plan price.

## 5. Rules (default, configurable thresholds)
| Rule | Trigger | Action | Level |
|---|---|---|---|
| Runaway session | ≥ 30% of today's usage (from 2M units) | Watch it, compact it | Red |
| Heavy context | ≥ 60% of the window or ≥ 400k tokens, active in the last 24 h | `/compact` now; cap `autoCompactWindow` | Orange |
| High fixed cost | Median startup context ≥ 60k tokens | `/doctor` and `/skill-doctor`, disable unused plugins and MCP, trim CLAUDE.md | Orange |
| Heavy startup | A session starts above 80k tokens | `/context` at the start of that session to see what weighs | Yellow |
| Costly pauses | ≥ 3 rebuilds after 5 min idle, ≥ 10% of the cost | Compact before a pause; on credits, `promptCacheTtl` set to `1h` | Yellow |
| Model switches | At least 3 model switches in the conversation | Pick the model at the start and keep it; avoid opusplan on long sessions | Yellow |
| Growing context | Over 20 turns, ≥ 85% increases and ×1.5 | `/clear` then a new session with a handoff note | Yellow |
| Rebuilt context | Other rebuilds ≥ 20% of the cost (at least 3) | Avoid model or MCP changes mid-task, split | Yellow |
| Oversized model | Opus ≥ 80%, responses < 250 tokens on average | Switch to Sonnet (`/model`) | Yellow |
| Finished task | Idle 3 days, context ≥ 40% | Archive | Info |
| Concentrated section | Section ≥ 50% of the week with one session ≥ 80% | Act on that session first | — |
| Week above pace | Projection ≥ ×1.5 the average | Alert | Red |
| Limit and credits | Weekly limit ≥ 80%; credits ≥ 90% of the cap | Alert | Red |

## 6. Collection health
Green: recent, successful collection. Yellow: partial. Orange: no collection for over 2 h during the collection window (often: app closed). Red: last collection failed.

## 7. Limits
Collects only while the app is open; Claude Code deletes logs after 30 days by default (`cleanupPeriodDays`), already collected totals stay in the database; titles and sections are per PC; Cloud sessions, claude.ai chat and Cowork are not counted; full access is asked again after each artifact update.
