# Acadly for Claude

Acadly is a study planner for university students on Mac, iPad and iPhone: tasks, notes, flashcards, courses, YouTube and podcasts in one place. This plugin lets Claude work with your Acadly data the way you do — see what is due today, add and complete tasks, write and edit notes, create and review flashcards, and organise courses and topics.

## Requirements

- The Acadly app for Mac, running on the same computer as Claude.
- In Acadly: **Settings → AI Agents (MCP)** → turn on **Allow AI agents to connect**, then press **Copy** next to *Access token*.
- Node.js 18 or later (Claude Desktop and Claude Code include one).

When you enable the plugin, Claude asks for the access token. Paste the token you copied.

## What Claude can do

| Tool | What it does |
|---|---|
| `get_overview` | Today's open and overdue tasks and the cards due |
| `search` | Search tasks, notes and flashcards |
| `list_tasks`, `create_task`, `update_task`, `complete_task`, `delete_task` | Manage tasks |
| `list_notes`, `read_note`, `create_note`, `update_note`, `delete_note` | Manage notes |
| `list_cards`, `create_cards`, `update_card`, `delete_card`, `review_card` | Manage and review flashcards |
| `list_categories`, `create_category`, `delete_category` | Manage courses and topics |
| `open_screen`, `set_theme` | Open a screen in Acadly or change its theme |

## How it works

`server/index.js` is a small Model Context Protocol server with no dependencies. It reads MCP messages from Claude over standard input and forwards each one to the Acadly app at `http://127.0.0.1:7438/mcp`, authenticated with your access token. It never connects anywhere else.

## Privacy Policy

- **Data collection:** the plugin itself stores nothing. It passes requests between Claude and the Acadly app on your own computer.
- **Usage and storage:** your tasks, notes and flashcards stay in the Acadly app on your device. Data that Claude reads through the tools is shared with Claude as part of your conversation, under Anthropic's terms.
- **Third-party sharing:** none. The plugin only talks to `127.0.0.1` (your own computer); no data is sent to Acadly's developers or any other service.
- **Retention:** the plugin keeps no data after a request finishes.
- **Your control:** turn off *Allow AI agents to connect* in Acadly, or press *New token*, to disconnect Claude at any time.
- **Contact:** open an issue in this repository.

## License

MIT
