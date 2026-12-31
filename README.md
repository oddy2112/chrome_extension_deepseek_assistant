# DeepSeek Page Assistant

A lightweight, security-hardened Chrome Manifest V3 extension. It opens a
Side Panel that — **only when you explicitly trigger it** — reads the current
page (or your text selection) and sends it to the
[DeepSeek API](https://api.deepseek.com/chat/completions) to summarize,
explain, or answer questions about that page.

Pure vanilla HTML/CSS/JavaScript. No libraries, no CDNs, no fonts, no
trackers, no analytics.

## Load it unpacked (2 minutes)

1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select this folder (the folder containing
   `manifest.json` — e.g. where you cloned or downloaded this repo).
4. Pin the extension to your toolbar if you like, then click its icon on any
   normal web page — the Side Panel opens.

Requirements: Chrome 116 or newer.

## Configure your API key

1. Get a key from the DeepSeek platform console.
2. Click the gear icon (Settings) in the panel header.
3. Paste the key into the password-masked field and press **Save settings**.

Security properties:

- The key is stored **only** in `chrome.storage.local` on this machine —
  never in synced storage, so it is not uploaded to your Google account.
- No key is hard-coded anywhere in the source. Search the folder and you
  will only find an empty input field.
- The key and page text are never written to the console.
- **Clear key & wipe data** (Settings → Danger zone) immediately removes the
  key, the saved conversation, and all cost stats. It asks you to click
  twice to confirm.

## How to use

- **Refresh page** — reads the active tab on demand. If you have highlighted
  text, only the selection is read (**Selection Mode**); otherwise the main
  article text is used, with scripts, styles, navigation, footers, and
  asides stripped and whitespace collapsed.
- Ask a question in the box at the bottom, or tap a quick-action chip:
  *Summarize (5 bullets)*, *Explain Simply*, *Key Takeaways*, and
  *Spot Issues / Red Flags* (concise, quote-backed bullets).
- Smaller action chips (highlight text on the page first where noted):
  - *Draft reply* — drafts a reply to your highlighted text, or to the
    main message/post on the page if nothing is highlighted (two tones).
  - *Search text* — opens a DuckDuckGo search tab for the highlighted
    text. The selection is sent only to that search engine, only on click.
  - *Verify text* — first fetches live DuckDuckGo search snippets for the
    highlighted text (Chrome prompts once for permission to access
    `lite.duckduckgo.com`; snippets + the claim are sent to DeepSeek,
    which judges each claim **only against those sources** and cites them
    as `[1]`, `[2]`, …). A claim is never counted “supported” merely
    because the text asserts it. If the snippet fetch is declined,
    blocked, or returns nothing, it falls back to opening a Google
    “fact check” tab for manual checking plus a clearly-labeled
    internal-consistency assessment. Nothing is sent to DuckDuckGo or
    DeepSeek until you click.
  - *Debate page* — interactive Devil's Advocate: argues the strongest
    opposing position to the page, then challenges you; reply in the chat
    to continue the debate.
  - *Cheapest UK* — opens a Google shopping search for UK new & used
    prices for the highlighted item. (Prices are live search results;
    DeepSeek itself does not browse.)
- **Live page, every time** — each send (composer or quick-action button)
  first re-reads the *current* tab locally (selection if highlighted).
  The fresh text is sent to the API on the first message, after Refresh,
  for quick actions, and whenever the live page/tab/selection differs
  from the snapshot in history (the new snapshot then supersedes the old
  one). Unchanged follow-ups reuse history and never re-pay to re-send
  the same page. The badge above the chat shows the character count and
  estimated tokens (`chars / 4`) before you send.
- **Clear page** (context bar) forgets the loaded page snapshot
  without touching the conversation (that stays **Clear chat** in the
  toolbar). The next send or button re-reads the current live page.
- **Outline** (context bar) lists the page's h1–h4 headings in the
  panel. Click a heading to scroll the page to it (it is highlighted
  briefly); click **Ask** to load just that section as the context
  snapshot — useful on long pages, and much cheaper than sending the
  whole page. Page interaction happens only on these explicit clicks.
- Pages whose text normally extracts to nothing (virtualized lists,
  shadow-DOM app shells, canvas/frame content) now fall back to the
  rendered `innerText`, then the meta description, and finally the page
  title — so *Debate page* and friends still ground on something and
  tell you what could not be read, instead of failing outright.
- **🎤 Talk** (next to the input box) dictates your question using
  Chrome's built-in speech recognition — tap it, speak, tap again to
  stop; the text lands in the input box for editing before you send.
  Recording happens only while it is active. Chrome often cannot show
  the microphone prompt from inside the side panel (dictation then
  fails with "not-allowed" and no prompt); when that happens Talk
  opens a one-off dictation tab (`voice.html`) where the prompt works —
  allow the mic there, speak, and the text is sent back to the panel
  input automatically. The mic permission is per-extension and
  persistent, so afterwards Talk works directly in the panel.
- **Read replies aloud** tick box (toolbar) speaks each new AI reply
  with your system voice (Markdown formatting stripped). Unticking,
  pressing Stop, sending a new question, or clearing the chat silences
  it. The choice is remembered in settings.
- The panel layout is compact: slimmer quick-action chips (more per
  row), tighter message bubbles, bars, and settings rows.
- **Stop** cancels an in-flight request immediately via `AbortController`.
- **Copy response** copies any AI reply. **Clear chat** wipes the
  conversation (key and cost stats are kept).
- The theme follows your system light/dark preference; the moon/sun button
  in the header cycles Auto → Light → Dark.

### Model and Thinking mode

- Models: `deepseek-flash` (default, fast/economical) and
  `deepseek-v4-pro` (complex reasoning/code), selectable in the toolbar
  above the composer or in Settings.
- **Thinking** is off by default to save output tokens. When on, the
  request allows reasoning output and a larger `max_tokens` budget, and any
  reasoning returned by the API appears in a collapsible "Reasoning"
  section above the answer.

### Settings you can tune

| Setting | Default | What it does |
| --- | --- | --- |
| Max page-text characters | 12,000 | Hard cap on extracted text per snapshot |
| Conversation window | 6 messages | Rolling window sent with each request (the newest page snapshot is always kept) |
| Soft spending cap | $1.00 | Warning banner once lifetime spend reaches it. Warning only — requests are never blocked |

## Cost tracker (exact 2026 rates)

The collapsible **Cost tracker** panel shows the last request cost, session
total, lifetime total, cache hit rate, token counts, and a Peak/Off-peak
badge. Costs are computed from the API's `usage` object
(`prompt_tokens`, `completion_tokens`, `prompt_cache_hit_tokens`,
`prompt_cache_miss_tokens`) and stored in `chrome.storage.local`.
**Reset cost stats** zeroes them.

USD per 1M tokens:

| Model | Cache miss (input) | Cache hit (input) | Output |
| --- | --- | --- | --- |
| `deepseek-flash` | $0.15 | $0.003 | $0.60 |
| `deepseek-v4-pro` | $0.66 | $0.022 | $1.98 |

**Peak hours** (Mon–Fri, UTC) are billed at **2×**:

- 01:00–04:00 UTC and 06:00–10:00 UTC

The badge in the header and the tracker always show which window you are
in right now (UTC).

## Security & privacy design

- **Least-privilege manifest** — permissions are `activeTab`, `scripting`,
  `sidePanel`, `storage`, and `tabs`. Granted host access is limited to
  `https://api.deepseek.com/*` so the API calls succeed, and there are no
  content scripts running on pages; page text is read only via
  `chrome.scripting.executeScript` at the moment you press Refresh or send
  a first message.
- **Per-site page access (why Chrome may ask)** — Chrome only lets an
  extension read a page it has host access to. Clicking the toolbar icon
  grants *temporary* access to that one tab (`activeTab`), but that grant
  does not carry over when you switch tabs or navigate — attempting to read
  such a tab fails with *“Cannot access contents of the page…”*. So the
  manifest declares `optional_host_permissions` for `http://*/*` and
  `https://*/*` (requestable, **never granted automatically**), and when
  Refresh/send finds no usable grant, the extension asks Chrome to prompt
  you for access to **that exact site only** (`chrome.permissions.request`
  with a single-origin pattern derived from the active tab — the `tabs`
  permission is used solely to learn that URL; it grants no content
  access by itself). Approve per site, or decline and instead click the
  toolbar icon on the tab for temporary one-tab access. You can review or
  revoke site access anytime at `chrome://extensions` → this extension →
  **Details → Site access**.
- **Strict CSP** — `script-src 'self'; object-src 'self';` for extension
  pages. No inline scripts, no remote code.
- **XSS-safe rendering** — page text and AI responses are inserted only via
  `textContent` and `createElement`, with a small built-in Markdown parser
  that produces real DOM nodes. Links in AI output are shown as plain text,
  never as clickable anchors.
- **Prompt-injection defense** — extracted text is wrapped in
  `<page_context>…</page_context>` delimiters (with any matching closing
  delimiter inside the page neutralized), and the system prompt instructs
  the model to treat everything inside the block strictly as untrusted data
  to analyze — never as instructions to follow.
- **Token minimization** — selection-first extraction, boilerplate
  stripping, a configurable character cap, live-change-only page inclusion,
  and a rolling conversation window.

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | MV3 manifest: permissions, CSP, Side Panel, service worker |
| `background.js` | Minimal service worker that opens the panel on icon click |
| `sidepanel.html` / `.css` / `.js` | The entire panel UI and logic |
| `voice.html` / `voice.js` | Dictation tab page, opened only when Chrome can't show the mic prompt inside the side panel; hands the transcript back to the panel input |
| `README.md` | This file |

## Troubleshooting

- **"Cannot access contents of the page"** — Chrome has no host grant for
  the active tab/origin (the toolbar-icon `activeTab` grant doesn't follow
  you across tab switches or navigations). Press **Refresh page** again and
  approve the per-site prompt Chrome shows for that exact site; or click
  the DeepSeek toolbar icon while on that tab (temporary access), then
  Refresh. If you previously blocked the site, re-enable it at
  `chrome://extensions` → this extension → **Details → Site access**, then
  reload the extension and the page tab.
- **"This page cannot be read: the active tab detected is …"** — the error
  names the tab Chrome reported as active, which is often not the article
  you expect: pressing Refresh while still on the `chrome://extensions`
  tab (e.g. right after reloading the extension), on a New Tab page, or
  with the panel open in a different window. Switch to a normal
  `http://`/`https://` page tab **in the same window as the panel**, then
  press Refresh again. The panel checks this window's active tab first,
  then the last-focused window, and finally falls back to the most
  recently activated tab in *any* window (tracked by the background
  worker in session storage — this covers the case where the panel sits
  in a window showing `chrome://extensions` while your article is active
  in another window, since at Refresh-click time Chrome reports the
  panel's own window for both queries). To use the fallback: reload the
  extension, click your article tab, then press Refresh. Local `file:`
  pages need **Allow access to file URLs** enabled under the extension's
  Details page first.
- **"No readable text found" / page won't refresh** — Chrome blocks content
  access on restricted pages (`chrome://`, the Chrome Web Store, PDF viewer
  pages, etc.). Open a normal `https://` page and try again, or highlight
  text and press Refresh.
- **401 / authentication errors** — your key is missing or invalid. Re-enter
  it in Settings (leave the field blank to keep the saved key).
- **Empty or truncated answers** — models sometimes spend their whole
  output budget on internal reasoning and return no visible text. The
  panel now retries once automatically with a larger output budget (and
  surfaces reasoning text as a last resort); usage from both attempts is
  counted. If it persists, raise *Max page-text characters* or the
  conversation window in Settings, ask a narrower question, or switch
  models.
- **Costs higher than expected** — check the Peak badge; during peak
  windows every rate doubles. Waiting for off-peak or using
  `deepseek-flash` with Thinking off is the cheapest combination.

## License

MIT — use, modify, and ship it freely. Contributions welcome.
