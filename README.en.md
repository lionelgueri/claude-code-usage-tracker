# Claude Code Usage Tracker (Suivi Conso Claude Code)

![Claude Code Usage Tracker](assets/cover.jpg)

**Your Claude Code usage coach, right inside Claude.**
It doesn't just count tokens: it tells you which session costs, why, and what to do next, in order.

*Version française : [README.md](README.md). This English version was translated automatically from the French original.*

> Independent project, not affiliated with Anthropic. "Claude" and "Claude Code" are trademarks of Anthropic.

---

## Why

Claude Code can burn through a plan's limit in a few hours without warning: one session whose context grows to several hundred thousand tokens, resent on every turn, is enough. Existing tools show lots of numbers; this one turns them into **actions**: compact this session, split that one, switch models, archive.

And it lives **inside Claude**: a pinned artifact you can open from your PC, the web or your phone. No server to run, no account to create.

## What it does

- **Key figures**: today, week and projection, pace versus the previous 4 weeks, month, 5-hour block, weekly limit, credits, value drawn from your plan.
- **Charts**: by week, by day (60 days), by month and model, stacked across machines.
- **Costed recommendations** per session, per section and overall, ranked by dollars saved per day: heavy context, growing context, costly pauses (expired cache), fixed startup cost (CLAUDE.md, skills, plugins, MCP), oversized model, finished task.
- **Claude Code settings**: on each PC, the settings that reduce usage, explained in plain words, with a button to apply them (backup copy and undo).
- **Alerts**: runaway session, week above pace, weekly limit, credit cap, failed collection.
- **Several PCs**: install the app on each machine, the data adds up on its own.
- **Claude Desktop sections**: sessions are grouped as in your sidebar, otherwise by folder.
- **Settings** inside the artifact: plan, price, cap, rule thresholds, machine names.
- Full built-in **methodology** tab.
- **English and French**: the interface follows your device language automatically, or the one chosen in Settings.

| Dashboard | Charts and actions |
|---|---|
| ![Dashboard](docs/screenshot-dashboard-en.png) | ![Charts](docs/screenshot-charts-en.png) |

**Alerts**: each one names the sessions involved.

![Alerts](docs/screenshot-actions-en.png)

**Sessions and recommendations**: what to do, session by session.

![Sessions and recommendations](docs/screenshot-sessions-en.png)

**Claude Code settings**: checkboxes, editable values, a preview of what will be written. Editable from anywhere, applied by the PC's app.

![Claude Code settings](docs/screenshot-settings-en.png)

*Screenshots with fictitious data.*

## Install (5 minutes)

**Requirements**
- [Claude Desktop](https://claude.ai/download) (Windows, macOS or Linux), signed in to your Claude account.
- [Node.js](https://nodejs.org) 18 or later, used to run [ccusage](https://github.com/ryoppippi/ccusage) through `npx`.
- Claude Code used on that PC (its logs live in `~/.claude/projects`).

**1. Create your own copy of the artifact.** In a Claude conversation, paste:

```text
Install the "Suivi Conso Claude Code" artifact by following https://github.com/lionelgueri/claude-code-usage-tracker/blob/main/INSTALL.md
```

Claude downloads the page, checks its hash, publishes it to **your** account and pins it.

**2. Install it as an app.** Open the artifact in Claude Desktop and click **Install as app**.

**3. Run the first collection.** In the app, click **Refresh** and allow **full access** (reading the logs and running ccusage). Then fill in your plan under **Settings**.

After that, **Refresh** also works from your phone or a browser: every PC with the app open collects within seconds, and you follow progress PC by PC.

Repeat steps 2 and 3 on every PC that uses Claude Code. On your phone or in a browser, just open the artifact: you see the data from all your machines.

> **Why does everyone publish their own copy?** Claude only grants disk access to artifacts from your own organization, and your copy keeps your data in your account. Never make your artifact public: its database holds your session titles and costs.

## Privacy

| Read on the PC | Stored in the artifact | Never leaves the PC |
|---|---|---|
| Token counters, model and timestamp of each response; Desktop session titles and sections | Daily totals, per-session counters, session titles, section and folder names, PC name | Conversation text, code, work files |

- The artifact's database is private, tied to your Claude account.
- ccusage telemetry is turned off on every run; the ccusage version is pinned.
- The code is readable here: the page in [`src/app.html`](src/app.html), the collector in [`src/collector.cjs`](src/collector.cjs).

## How it works

```mermaid
flowchart LR
  A(Claude Code logs on each PC) --> B(Installed app: ccusage and counters)
  B --> C(Artifact database: one row per machine)
  C --> D(Dashboard in Claude, on PC, web and mobile)
```

The same artifact opens two ways: **inside Claude**, it shows the data; **installed as an app** from Claude Desktop, it can also read the disk and run ccusage, so it does the collecting. Details and rules: [docs/methodology.md](docs/methodology.md).

## Updating

When a new version is out, the installed app tells you (it checks once a day) and offers a **Copy the update command** button, also available in **Settings**. Paste the command into a Claude conversation: Claude republishes the new version onto your artifact and your data is kept. The app asks for full access once after the update.

The command, if you'd rather type it:

```text
Update my "Suivi Conso Claude Code" artifact by following https://github.com/lionelgueri/claude-code-usage-tracker/blob/main/INSTALL.md
```

## Known limits

- Collection only runs while the app is open (tray icon); a PC that was off catches up on the next collection.
- Amounts are **API-equivalent** costs computed by ccusage, not bills.
- The weekly limit and account credits have no official interface. By default they are not tracked: the cards link to your Usage page. Settings offers two options: **manual entry**, or an **automatic reading (advanced)**, a Claude scheduled task you create yourself that reads your Usage page in Claude Desktop's built-in browser, read-only, a few times a day.
- Claude Code's status line does pass these limits, but Claude Desktop's Code tab doesn't run it (tested in 0.4.0), so that route was dropped.
- Titles and sections come from undocumented internal files of Claude Desktop.
- Cloud sessions, claude.ai chat and Cowork are not counted.

## Development

```bash
npm test        # calculation and collector tests (Node 18+, no dependencies)
npm run build   # builds dist/index.html from src/
```

## License

[MIT](LICENSE) © 2026 Lionel Guéri. Independent project, not affiliated with Anthropic. Built on [ccusage](https://github.com/ryoppippi/ccusage) (MIT).
