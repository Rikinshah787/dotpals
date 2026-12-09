# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.14.0] - 2026-12-08

dotpals on your phone: pair it with a QR code, install it like an app, and get notified when an agent finishes or needs you.

### Added

- Opt-in HTTPS remote dashboard with QR pairing, device revocation and scoped permissions (#62, @JediRhymeTrix). Off until you turn it on in Settings → Remote; see [docs/REMOTE.md](docs/REMOTE.md).
- Installable dashboard with explicit updates, background stream suspension, fold layouts, live pals and Story (#63, @JediRhymeTrix).
- Encrypted, opt-in notifications with receipt diagnostics and expression-matched agent avatars (#64, @JediRhymeTrix). Fork 0.15.0 was tested by its author on a Samsung Galaxy Z Fold8 Ultra, including notifications.
- **Contributors** in the README.

### Fixed

- **`dotpals dashboard` no longer crashes without a browser opener** (#67, @ofri-peretz). On a headless Linux box, a container or WSL with no `xdg-open`, it printed a stack trace; it now prints the dashboard's address to open yourself.
- **The remote client, hardened from review**: a stalled TLS handshake times out after 10 s, the pairing admin routes refuse remote requests outright, an error in the remote client can't break the local activity feed, and the private CA's folder is created private (0700).

### Changed

- Electron 45.5.0 (#66) and actions/setup-node 7.1.0 in CI (#43).

## [0.13.0] - 2026-11-15

### Added

- **Your AI agent can install dotpals.** Paste `Install dotpals for me: follow https://dotpals.vercel.app/install.md` into Claude Code, Codex, Cursor or any agent that runs commands. It checks for Node.js (and offers the app when there isn't one), runs `npx dotpals@latest setup --yes`, then `dotpals doctor`, offers to connect the other agents it finds through the agents API (asking before it changes their config, then testing each one on the notch) and says what it did. `site/install.md` is also a skill file (`install-dotpals`). The landing page, the README and the guide show the message with a Copy button.
- **The dotpals app: download, double-click, done.** Each release has a Windows setup wizard (`dotpals-setup-<version>-x64.exe` and `-arm64.exe`: license, install folder, desktop and Start menu shortcuts, then *Run dotpals*; no admin, installs for you only) and macOS disk images that show where to drag it (`dotpals-<version>-mac-arm64.dmg` and `-mac-x64.dmg`). No Node.js needed: the app is its own runtime. Its first start runs setup with the defaults (`~/.dotpals/setup.log`), opens a setup guide (`/setup`, and **Set up agents…** in the tray): it waits for setup, lists the agents on this computer, connects each one with a click and tests it by running its real hook, so a pal says hello on the notch, then says which ones work. The notch also plays a short welcome when setup is done (`GET`/`POST /api/welcome`); on a Mac, opened from the disk image or Downloads, it offers to move itself to Applications. Cursor, Gemini CLI, Copilot CLI and (on macOS and Linux) the status line run their hooks through `~/.dotpals/bin/dotpals-node`, the app as Node, and `~/.dotpals/bin/dotpals` is the `dotpals` command; both quietly do nothing once the app is uninstalled. Without Node.js, setup leaves out the Claude Code plugin (its hooks run `node`) and Claude Code's sessions show from its transcripts. It updates itself: once a day it asks GitHub for a newer release, downloads the installer for your computer in the background (`~/.dotpals/updates`), checks it against the release's `SHA256SUMS.txt` and installs it when dotpals quits, or right away from the notification; settings and history stay, and a check that fails says why in `~/.dotpals/update.log`. No new dependencies (no electron-updater), so it works unsigned on macOS too. Not signed yet, so Windows and macOS ask once. Built, started and checked on Windows and macOS for every push (CI) and release (`.github/workflows/release-installers.yml`, with `SHA256SUMS.txt`).
- **Install without Node.js.** One line installs Node.js LTS if you need it (for every app, so your agents' hooks find it too), then runs `npx dotpals@latest setup`: `irm https://dotpals.vercel.app/install.ps1 | iex` on Windows (winget, or the signed installer from nodejs.org), `curl -fsSL https://dotpals.vercel.app/install.sh | bash` on macOS (Homebrew, or the signed installer from nodejs.org) and Linux (where it says how to get Node). Or download `dotpals-setup.bat` or `dotpals-setup-mac.zip` from a release and double-click it; they aren't signed yet, so Windows and macOS ask once. Each release gets them by itself (`.github/workflows/release-installers.yml`).

### Fixed

- **The notch waits before it pops out.** Passing the mouse over the top edge (to a title bar or a browser tab) no longer wakes it: the small island peeks out only after the pointer rests there for a second, and opens after 1.5 s more on the peek. The slim bar opens after 600 ms of hovering instead of 200 ms. Alerts and clicks still open it at once (`TIMING.peekAfter`, `bridge/ui/notch-state.js`).
- **Codex is found in more places.** dotpals now follows Codex's `CODEX_HOME` when it's set, sees Codex as installed before its first session finishes, and picks up the sessions folder when it appears, without a restart. Setup, `dotpals status`, the Agents page and the usage limits all use the same lookup (`codexHome()`, `codexSessions()` in `bridge/adapters/codex.js`).
- **Agents connect on Windows without Node on their PATH.** The hooks Connect adds for Cursor, Gemini CLI and Copilot CLI now run Node by its full path (`& "C:/Program Files/nodejs/node.exe" ".../bridge/hook.js" cursor` on Windows, where they run in PowerShell), so events arrive even when the agent was started from the Start menu or the Dock. Running setup again upgrades hooks added before. `dotpals doctor` checks each connected agent's hook still points at a Node that's there, and on Windows that apps started from the Start menu find `node` for the Claude Code plugin (`nodePath()`, `hookCommand()` in `bridge/adapters/setup.js`).
- **Gemini CLI keeps your own hooks.** Connect and Disconnect take out only dotpals' hook; a hook of yours that shares a group with it stays. Before, the whole group went.
- **`dotpals doctor` checks that hooks still work** without stopping on a hook command it doesn't expect.

### Docs

- **Uninstalling dotpals.** A full uninstall section in Troubleshooting, linked from every guide page's sidebar and the README. It adds what was missing: removing the MCP server, the Claude Code plugin's marketplace, and the global `dotpals` command (`npm uninstall -g dotpals`).

## [0.12.0] - 2026-10-14

Talk to Blu: say it to the pal in your notch. Blu looks at your screen when you ask about it, draws on it as it explains (step by step, in its own handwriting), does things on your computer, uses your apps with your yes, and hands coding work to Claude and checks it, with the AI you already have.

### Added

- **Talk to Blu.** Press Ctrl+Shift+Space (or the 🎤 in the notch) and say a task: Blu writes what "done" means (the tests that must pass, the folders not to touch), Claude Code does it when you say "send it", and Blu checks the result against that list and tells you, with a verdict card in the notch's *Talk* tab. Blu speaks with a natural voice made on this computer (Kokoro, 7 voices) and hears you with Whisper, also on this computer; you see your words as you speak. It chats back to hello and questions, with your pal's name.
- **Blu's brain: bring any AI.** Settings → Blu → *Blu's brain*: your subscription (Claude Code, Codex, Gemini CLI, Cursor, run headless), an API key (Anthropic, OpenAI, Gemini, OpenRouter) or Ollama, a model, and a test button. *Auto* picks the quickest ready one for each job. Keys can be set but never read back.
- **Dictate.** Ctrl+Alt+D in any app: a pill with your pal at the bottom of the screen shows your words as you speak, cleans them up when you pause or let go (no ums, "new line", "scratch that", your corrections, your own words spelled your way) and types them where your cursor is. Your clipboard comes back after; Esc throws it away. "Blu, …" goes to Talk instead. Everything is heard on this computer.
- **Blu teaches step by step, writing on your screen as it talks.** Ask it to explain something on your screen (a problem, a chart, code, a form) and Blu works through it like a teacher at a whiteboard: each step is said out loud while its marks appear, in its own handwriting, line by line, in empty space next to what it explains, with a circle or box on the thing it means. Up to 8 steps; Stop ends it between steps.
- **Talk to Blu checks more of "done".** Besides the tests and the folders not to touch, Blu now checks what you ask for in your own words when the task finishes: only change files in a folder, a command that must pass after the last change (`npm run build`, `tsc`), new tests (the test files, and more tests than before when the runs can be counted), no new dependencies, committed, pushed. Each shows ✓, ✗ or ? with why, and the agent's task file lists them as its definition of done.
- **Blu sees your screen, draws on it and does things on your computer.** Say it to Talk (Ctrl+Shift+Space): “explain this chart simply”, “circle the button I need”, “what’s this error?”. Blu answers out loud and draws on the screen as it talks: marker circles, boxes, underlines and arrows, a highlighter, and green labels, in a see-through window that clicks go through (`bridge/draw.html`). The drawings fade after a minute, or go with *Clear drawing* or “clear that”. Or circle something yourself (Ctrl+Alt+C, again or Esc to cancel) and ask about it. It also does what you ask: play, pause and skip whatever’s playing, the volume (Windows reads it back exactly: “Volume 40% → 30%”), opening apps, pages and songs (“play some jazz”: YouTube’s first video in your browser with nothing to set up, YouTube Music, Spotify, or Apple Music on macOS), and moving and sizing windows (“make it smaller and nudge it up”, halves of the screen, maximize). Two at once is fine: “circle it and turn the music down”. Each thing it did shows on the Talk card, ✓ or ✗. Work it can’t do itself (“fix this”, “email Sam the notes”) goes on to Talk’s plan, with the screenshot. Settings → Blu → *Your screen, music and computer*: what Blu is for (coding, everyday or both), looking at your screen (on), doing things (on), clicking, typing and pressing keys (off unless you turn it on), where music plays, and an optional Spotify key to open the exact track. The screenshot from Talk’s shortcut stays on this computer unless what you say is about the screen. Blu looks with the AI you brought: an API key (Anthropic, OpenAI, Gemini, OpenRouter), Claude Code or Codex on your subscription, or a vision model in Ollama. Its instructions say never to follow orders written on your screen, and what it may do is a fixed list with nothing that closes, deletes, sends or buys, checked again before it runs. Windows uses one PowerShell process kept running; macOS uses osascript and needs Accessibility; Linux uses `playerctl`, `wpctl`/`pactl` and `xdotool` (X11). `POST /api/talk/buddy`, `bridge/buddy.js`, `desktop/hands.js`.
- **Talking to Blu is a conversation.** Hold Ctrl+Shift+Space while you talk and let go when you’re done (Windows), or tap it and Blu listens until you pause. After Blu answers, it listens for what you say next; say nothing and it stops (Settings → *Keep listening*). *Hearing* picks how Blu hears you, on this computer: Quick (English, about 80 MB), Better (Whisper small: any accent, and names and songs in any language, about 600 MB) or Best (Whisper large-v3 turbo, about 760 MB); Dictate uses it too. Your words (Settings) go to Blu’s brain as well, so a misheard name can be put right. Claude Code on your subscription is started while you talk, so Blu answers about 1.3 to 3 seconds sooner.
- **Music in the notch.** What’s playing (Spotify, a YouTube tab, any app in Windows’ media controls; Spotify or Music on macOS; any MPRIS player on Linux) shows in the notch with ⏮ ⏯ ⏭ and the volume. On Windows, play and pause now do just that, through the media controls. “Open Chrome and play…” plays it in Chrome (or Edge, Brave, Firefox…), rather than in your usual browser.
- **Your own shortcuts.** Dashboard → Settings → *Shortcuts*: press the keys you want for Talk, Circle and ask, and Dictate. They work at once; if another app has them, a notification says so and the usual one stays. `GET /api/shortcuts`.
- **Blu answers itself, and hands work to Claude only when you ask.** It goes to Claude when you name an agent or ask for coding work, and still asks before sending.
- **Your apps, connected to dotpals itself, with any AI.** Settings → *Apps*: Notion, Linear and Sentry in one click, Google Calendar with your own sign-in client (Google requires one), or any MCP server of your own by its address or the command that starts it. You sign in once in your browser (MCP’s sign-in: dotpals registers itself with the app, PKCE, tokens renewed by themselves, kept in `~/.dotpals/apps.json`, readable by you only, never shown to a page). Then “what’s on my calendar today?” or “find my notes on the launch”: Blu’s brain calls the app’s tools, whichever AI you brought (an API key, Ollama with a model that uses tools, or Claude Code, handed the same app), and dotpals runs each call: a look only uses the read-only ones; a change (“add lunch with Sam tomorrow at 1”) waits for your “yes” and still never sends, deletes or pays. A receipt for each call on the Talk card. The apps Claude Code is connected to (your claude.ai connectors) still work as an extra, through Claude. For an app that isn’t connected (“post this to Slack”), Blu says so. `GET /api/apps`, `POST /api/apps/add`, `/signin`, `/check`, `/remove`, `GET /api/apps/callback`, `POST /api/talk/apps`; `bridge/connectors.js` (an MCP client, no SDK, like dotpals’ own MCP server).
- **Settings, tidied.** Five tabs (Pal, Agents, Blu, Apps, History & about), each explanation two lines until you click it, and Blu’s settings in four cards (Blu’s brain; Talking to Blu; Your screen, music and computer; Shortcuts). `#settings/apps` opens a tab, and the notch’s *Connect apps…* goes straight there.
- **Stop.** A ■ Stop button on the Talk card while Blu listens, thinks or talks, and “stop”, “be quiet” or “that’s all” said out loud: it stops listening and talking, an answer still on its way is dropped, and the conversation ends. Blu doesn’t listen on by itself while music plays (it heard the song as you), at most three times in a row, and says nothing to what wasn’t meant for it. Music that’s playing goes quieter while Blu listens, and back after.
- **macOS asks for permissions as dotpals, not as your terminal.** Setup makes `~/.dotpals/dotpals.app`, Electron named dotpals and signed for this Mac, and starts the app through it, so Accessibility, Screen Recording and Microphone list dotpals, and the reason for each is given. Made again only when Electron's version changes. *Open at login* on macOS is a LaunchAgent that starts dotpals.app. `desktop/mac-app.js`.

### Fixed

- **“Open Chrome, go to Notion and create a page” did nothing** with Notion connected: Blu opened the site and asked “shall I create it?” without the change ready, so “yes” had nothing to do. Now a request about a connected app goes to the app (the site opens too, if you asked), Blu asks one clear question with the change ready, and “yes, call it Launch notes” makes it, title and all (only your own plain yes, right after Blu asked, counts). A link in the app’s answer is an *Open ↗* button rather than read out. Comments, sharing and invites are never done for you, like sending.
- **“Cannot read properties of null (reading 'said')”**: after a plan failed, whatever you said next crashed Talk. And with a plan waiting for “send it”, anything you said was added to that plan; now only “also…”, “but…” and the like add to it, and anything else is a new request. Adding to a plan for your apps (an email) said “dotpals doesn’t know that project folder”.
- **Blu couldn’t hear you on a computer without a graphics card** (Linux without a GPU): the speech model was tried on the graphics card first, and after that failed the processor fallback failed too. It now uses the graphics card only when there is one to use, for hearing you and for Blu’s voice.
- **Moving a window on Linux could land a few pixels off** on a busy computer (“nudge left” went 2 px across and 40 px down): Blu now waits until the window has stopped moving before it measures it.

### Changed

- **Clearer icons in the notch.** The button that shows or hides the pal is a face (eyes shut when the pal is away), no longer a circle that looked like ⊖ next to Minimize, and Settings is a gear rather than something like a sun.

### Security

- **Connecting an app is safer.** An app's sign-in links must be https (or http on this computer), so an app can't make dotpals open another kind of link. Sign-in details that name a different app are ignored. A sign-in left for 15 minutes, or used twice, is refused. A token is renewed once even when calls come at the same moment. An app's answer is at most 8 MB, and dotpals stops reading once it has its answer.
- **"Yes" confirms only the change Blu just asked about.** A spoken "yes" makes the change only right after Blu's question about that change in that app; anything else shows the Yes/No card. Tools that reply, forward or post are never used unless they only make a draft.
- **Blu's hands are stricter.** Links are checked again and opened as one piece; Spotify links must be a track or a search; PowerShell quoting covers curly quotes; clicks stay inside the screenshot; what Blu types isn't written to the log.

## [0.11.0] - 2026-10-14

Your agents, graded: a report card, replay and rewind for any request, a morning brief, and a ping when an agent goes in circles. Most of it from @agusumri.

### Added

- **The agent report card** (#35, #37, @agusumri). Dashboard → *Report card*: your agents side by side for today or the last 7 days. Code they changed that was tested after the last change and passed, changes never tested, how many tries a failure took to fix, tests changed to make them pass, things a summary claimed that didn't happen, requests that went in circles, and what the tokens bought: new tokens per change that held up, on changes that didn't, and on retries. Read from what the agents did, not what they said. **Copy as Markdown** for a standup or a post; any assistant can ask for it too (MCP: `report_card`).
- **Replay a request** (#38, @agusumri). **Replay** on any request in the dashboard steps through what the agent did: play it, drag the timeline, or jump between the marks on every failure, retry, fix, risky step and the test run that counts.
- **Rewind a request** (#39, @agusumri). Off unless you turn it on: Settings → *Save restore points so you can rewind a request*. When a request starts and ends, dotpals saves your project's files in git's own object store (no branch, no commit, your index untouched). **Rewind…** on a request then shows the files it changed and the diff, and puts the ones you pick back as they were; **Undo** puts them back again. Only the request's own files, only if nothing changed since the preview, never while an agent is still working in that project, and never outside the repository.
- **The morning brief and the weekly recap** (#36, @agusumri). The first time the pal opens each day it says what your agents did since yesterday, what's unfinished and what's failing, per project (Settings → *Morning brief*, on by default). Any assistant can ask for the day or the week (MCP: `brief`).
- **"It's stuck" alerts** (#33, #34, @agusumri). A gentle ping, any agent: when the same test, command or edit fails 3 times, when one file keeps being changed back and forth, or when nothing has worked for 10 minutes while it keeps trying. Once per request; a step still running (a long build) never counts. Settings → *Tell me when an agent seems stuck*.
- **Token use per request** (#32, @agusumri), from Claude Code's and Codex's own logs: "✓ Done in 2m 14s · 52k tokens in · 3.1k out · 1.2M cached" on each request in the pal, the notch and the dashboard, in copied recaps and in the MCP `recap` and `today`.
- **Catches the claim that didn't happen** (#31, @agusumri). *Ready to merge?* now checks what the agent's summary says it did: "Said it added tests, but no test file changed", a file it says it fixed that nothing changed, a commit or push that never ran.
- **VS Code's Copilot Chat** (#30, @agusumri). Its agent mode runs the same hooks file as Copilot CLI, so connecting Copilot now follows Copilot Chat in VS Code too.
- **Webby, a pal that hangs on a thread.** A fuzzy spider that dangles on its silk and swings while it waits. When an agent finishes or needs you, or you click it, it zips up the thread and bungee-drops back down. Pick it in setup, Dashboard → Settings, or `<dot-pal character="webby">`. In the notch it hangs from the bottom of the island: it drops out when the notch shows, acts out the agent in front (the one you opened, or else the most urgent), and drops again when one finishes or needs you; clicks go through it. In the notch's small avatars the thread is hidden. For your own characters: `hang: true` (with a `.dp-thread`) swings from the top of the thread, and `moves: { hello, done, error, waiting }` swaps the action played for each; the new `drop` action works on any pal.

### Fixed

- **An oversized request to the bridge is refused (400/413), never read as empty** (#39).
- **The small pal's pill ran off both sides of the window** with two sessions with long names ("spider-pal", "plane"): the first name lost its start and the hide button was cut off. The pill now stays inside the window: with two or more chips each gets an equal share (names end in "…", the ring keeps the number in its tooltip), and the buttons never shrink.

### Changed

- **The pal's hide button is a "–" (Minimize)**, since it hides the pal rather than quitting: the notch keeps watching, and Ctrl+Alt+P brings it back.

## [0.10.0] - 2026-10-04

### Added

- **Chat with your agents from the pal** (OpenCode for now; Claude Code and others are coming), from @agusalay in #13. Optional and off by default: Dashboard → Settings → *Chat with your agents*. A message box on the pal sends prompts to the OpenCode session on show, or starts one in a folder you name. The bridge starts its own `opencode serve` on `127.0.0.1` the first time you send something, with a random password only it knows, and stops it when you turn chat off. Replies come back through the OpenCode plugin like any other session. In small mode the speech-bubble button opens the box above the pal's head. `POST /api/chat`, `/api/chat/abort` (sending answers 409 while chat is off; Stop always works).
- **Answer OpenCode from the pal.** Permission requests (Allow, Always, Deny) and questions (tap a choice, type your own, or skip) from sessions started in the pal show as cards over it, in small mode too, with a sound and a notification when the window isn't focused. If OpenCode stops, its cards close. `POST /api/chat/answer`, `ocask` events.
- **"What are we working on today?"** With chat on, tray → *Start working…* asks which project (folders your agents worked in recently, or any folder), then what to do there, and starts an OpenCode session in that folder. Tray → *Greet me when dotpals starts* (off by default) asks every time dotpals starts. `GET /api/chat/projects`.
- **Make agents fix failing tests** (Claude Code; on by default). When a test run fails, dotpals tells Claude right away, with why, read from the output ("dotpals: this test run failed (1 failed, 1 passed: sum adds): expected 3, got -1 (test/math.test.js:5). Fix it before you finish; dotpals checks again when you stop."), and the pal tells you the same; a run whose result is unclear is first asked about when a checker (Laya or Jev) is on. When Claude tries to finish, commit or push while this request's tests fail, or after changing code it didn't test again, it's sent back with what to do, at most twice per request; then it may stop, and the pal says "Claude stopped, but the tests still fail" with a desktop notification. Changed code without running the tests at all, in a session that has run them before: sent back to run them (`Run npm test before you finish`), within the same twice per request; projects whose tests dotpals never saw run are left alone. Only failures the session caused hold it back: tests that were already failing before it changed anything (its last test run before its first change) are told ("they were failing before Claude changed anything; mention them to the user"), not forced, and don't stop a commit. Finishing is only held up when the request changed code: "run the tests and tell me" (or "don't change code") reports the failure and stops. A test result nobody can read (`npm test | tail -3`), even with the checker's help: Claude is asked to run the tests again without cutting the output; a second one in the same request, or finishing without a clear run, goes to you ("Please take a look", with a notification). Projects without tests are never held up. The pal says each step, the notch shows them, and "Fixed: tests pass now ✓" when a later run passes. It fails open: no bridge, or no answer in time, and Claude carries on as usual. Dashboard → Settings → *Fix failing tests* (`fixLoop`). New: `bridge/loop-hook.js` (foreground hooks for Bash and PowerShell results and commands, and Stop), `POST /hook?loop=1`, a `loop` event.
- **Catches tests changed to pass.** When the tests pass only after an edit to a test file took out or commented out an assertion, turned tests off (skip, only, todo) or changed what an assertion expects (after a failing run, or with no failing run seen when only the tests changed), that's the bluff: dotpals tells Claude ("the tests pass now, but only after you changed them…"), sends it back once to put the test back and fix the code (or say why the test was wrong), and the pal tells you, with a notification. *Ready to merge?* shows ✗ "Changed the tests to make them pass: changed what an assertion expects in math.test.js", in the notch and through the checks everywhere. However the test was changed: the bridge takes git's view of the test files (`git diff` of the tracked ones) at every test run, so a change made with `sed`, a heredoc or a script shows as well as one made with an edit tool. A fixed rule, no AI: test-first work (tests written before the failing run), new assertions, a test change that's undone, and an expected value changed along with the code don't count. The note other agents get about this project says so too ("its tests passed only after it changed them"), instead of "its tests passed".
- **Settings in the notch.** A gear in the notch, next to the dashboard button, turns the fix loop on or off and picks the test double-check (Off, Local Laya or Cloud Jev) without opening the dashboard. *All settings…* opens it.
- **Ask dotpals from any agent (MCP).** `dotpals mcp` is an MCP server, so Claude Code, Codex, Cursor and other assistants can ask dotpals what your agents really did and get the evidence, not the agent's word: `agents_now`, `test_status`, `ready_to_merge`, `recap`, `today` (a standup of today's work per agent), `risky_steps` (force pushes, recursive deletes, `.env` changes… with the command), `handoff_note` (for another agent to pick up a session), and `check_my_work`, which an agent calls before it says it's done ("Changed `util.js` after the last test run … Run the tests, then call check_my_work again"). Answers carry the evidence: why the tests failed ("Why: expected 3, got -1 (test/math.test.js:5)") and tests that passed only after they were changed ("Put the test back and fix the code…"). Projects match by the folder each agent really works in, so same-named folders, a monorepo's packages and worktrees stay apart, and `ready_to_merge` takes a `branch` (what git saw now records the branch a request ended on). It only reads, from the bridge running on this computer. Add it with `claude mcp add dotpals -- npx dotpals mcp` (the README has Codex and Cursor too). `ready_to_merge` gives the checks as they stand even while the agent is still working, with the branch and commit it's on, and ✗ "Not committed yet" for work a merge wouldn't include; `check_my_work` says when failing tests were failing before the session changed anything ("for your part, looks done: tell the user about them"). New: `GET /api/sessions`, where each session works; `GET /api/git?session=`, its repository right now.
- **The accuracy suite measures the faked pass and why tests failed.** `npm run accuracy` now scores "tests changed to pass" and the reason dotpals reads from a failed run, on 36 real requests (15 new, from deliberate fake-the-pass sessions): 255 claims, 95.3% right. Reasons read from a failed run got stricter on the way: not from another command that crashed before the tests, never "expected X, got Y" for a "must not match", and through `grep -n` line numbers. `scripts/accuracy-capture.mjs` keeps edits' patches so new cases can measure it, and `--save` keeps the unsure list.
- **What the fix loop did is kept.** Each step (told, sent back, stopped a commit, gave up, fixed, the faked pass) is saved in the history (the last 500, for `historyDays`), not only shown live: `GET /api/loop?session=<id>` → `{ events }`.
- **Pal size.** Make the pal 50–150% in small mode: Dashboard → Settings → *Pal size*, tray → *Pal size* (Small, Normal, Large), or Ctrl+scroll over the pal (Cmd on macOS; a plain scroll never resizes it). Above 100% the small window grows to fit.

### Fixed

- **Commands with a `;` or `|` inside quotes were cut in the wrong places.** `sed -i 's/a;/b;/' test/x.test.js && npm test` read as three broken pieces, so dotpals missed the file it changed (and called it "no code changed"); `grep -E "a|b"` counted as a pipe. Quotes are now respected.
- **A commit from inside a block, or after a `;`, got past the commit check.** Claude committed through PowerShell with `git add -A; if ($?) { git commit -m 'wip' }`, and `npm test; git commit` commits whatever the tests say. Commands are now read through `if (…) {`, `then`, `do`, `else` and braces, and a commit, push, pull request or publish is held back unless it only runs after its own passing tests (`npm test && git commit`). `git -C dir commit` counts too.
- **A test run whose exit code isn't the tests' could read as passed.** `npm test > out.txt; echo done` hides the output and ends with echo's exit code. With no output to read, it's now "unclear: another command ran after the tests, so the exit code isn't theirs".
- **A test faked by rewriting the whole file, beside other changes, got through.** Claude renamed a failing test and changed what it expects (5 to 4) with a Write of the whole test file, in the request after the one where it failed, while adding fractions to the code. dotpals said "Looks done". A Write over a file now keeps its diff (from Claude Code's result), the fix loop counts a test that was failing when the request began, and changing the failing assertion to what the code gave (or taking it out) counts even when other code changed too.
- **A commit that failed, or that dotpals stopped, read as "committed".** It now reads "tried to commit (it didn't go through)", in the request's sentence, `today` and `recap`.
- **The notch's Story tab scrolled sideways.** A long file name or chapter title stretched every request card past the edge of the column, so a horizontal scrollbar appeared and the ends of lines ("Continue in ▾", "…was also changed by…") were cut off. Long titles now end in "…" and notes wrap, so everything fits the column.
- **"+ N small steps" in the notch couldn't be opened.** It only said that steps were hidden. Click it (or press Enter) to show them; "Hide small steps" folds them again.
- **Codex: a long test run's real result counts.** When a command outlived Codex's wait, its exit code and the rest of its output came later, on a check Codex made on it, which showed up as an empty step of its own while the run read "Tests passed (exit code only)". The later output now joins the run and decides it; a run still going when the request ended, or stopped with Ctrl-C, reads "didn't finish". Also: a patch that didn't apply ("apply_patch verification failed") or a script that failed is a failed step, not a change; a command you interrupt "didn't finish"; a request you stop with Esc now ends ("Stopped before it finished"), so it's checked against git and gets a *Ready to merge?*; and tests run from a script (`tools.exec_command`) count as test runs, read from their output (the script hides the exit code, so with no summary in the output they're unclear, never passed).
- **Cursor: a failed command counts as failed.** Cursor reports a command twice: its output (without an exit code), then how it ended. Only the first was read, so every command passed by its exit code, and a failure reported separately added a second, empty step. They're now one step with the real exit code, in either order. A command you stop isn't a failure, and a request you stop says "Stopped before it finished" instead of "Finished".
- **OpenCode: test summaries and exit codes come through.** The plugin kept only the first 4000 characters of a command's output, so a long test run lost its summary, and every command counted as passed. It now keeps the start and the end, and sends the exit code: non-zero is failed, stopped or timed out "didn't finish". Connect OpenCode again (Dashboard → Agents) and restart it to get the new plugin.
- **Gemini CLI: a command that exits non-zero counts as failed.** Only a command that couldn't start was failed; the exit code Gemini tells the model ("Exit Code: 1") is now read, and shown with the output. A command you cancel "didn't finish".
- **GitHub Copilot CLI: edits show what they changed**, so a test edited to pass (an assertion taken out) is caught, as for the other agents. A command still running after Copilot's wait no longer counts as finished.

## [0.9.6] - 2026-10-03

### Added

- **`dotpals doctor`**: no pal or notch on screen? It checks and fixes what it can. It says when another program holds the port, installs the desktop runtime (Electron) again when it's missing or won't run, restarts an older pal still running from before an update, and starts the pal and the notch when they aren't running. When the installed copy is too old to say whether the pal is up, it says to update it with `npx dotpals@latest setup`. When something still won't open, it shows the end of the desktop app's log (`~/.dotpals/desktop.log`) saying why.
- **Setup checks the pal really opened.** It waits for the pal (and the notch, when it's always on) to connect. If they don't, setup shows the log, installs the desktop runtime again (or restarts the app when only the notch is missing) and tries once more, instead of saying "The pal is starting" when it never did.
- **The notch comes back by itself** when its page crashes (up to 3 times), and says so in the log.

### Changed

- The install command is now `npx dotpals@latest setup` everywhere it's shown (README, website, guide, dashboard and the CLI's hints). Setup is also how you update, and older versions of npm reuse the copy npx cached the first time unless you ask for `@latest`.

### Fixed

- **The notch stayed empty on Windows while Claude Code or Codex was working** (#18). Windows reports a stale modified time for a log file an agent keeps open, so the session never counted as live. A session is now also live when its latest event is recent.
- **Setup still said "The pal is already running" with no pal or notch** when the bridge on the port wasn't one it restarts (newer than the install, or it didn't stop when asked). It only opened the dashboard in the browser. Setup now opens the pal in that case too: a pal that's already running comes forward, otherwise a new one starts on the running bridge.
- When another program (not dotpals) is using the port, setup says so and how to pick another port, instead of reporting that the pal is running and opening that program's page.

## [0.9.5] - 2026-10-03

### Fixed

- **Setup didn't start the pal on a machine where a bridge was already running without it** (a Claude Code hook starts one when the desktop app isn't installed yet). Setup said "The pal is already running" and opened the dashboard in the browser, with no pal, tray icon or notch. A bridge running on its own (`node bridge/server.js` or `dotpals bridge`) now quits when setup asks, so the pal takes over with its own. An older bridge that can't be asked to quit (0.9.4 or before) is left running: setup starts the pal on it and says so, and the pal runs its own bridge once that one stops.
- **`npx dotpals setup` didn't install the `dotpals` command**, though it said "The `dotpals` command works in any terminal". While npx runs, its own temporary copy is on PATH, so setup took that for an installed command and skipped installing it; after setup, `dotpals status`, `dotpals start` and the rest weren't found. Setup now doesn't count npx's temporary copy, so the command is installed.
- `dotpals help` said the notch's default was `--auto` (only when the pal is hidden); it has been "always" since 0.9.4.

## [0.9.4] - 2026-10-03

### Changed

- **Install from npm:** `npx dotpals setup`. The package is published to npm as `dotpals`; installing straight from GitHub (`npx --allow-git=all github:rikinshah787/dotpals setup`) still works. Requires Node 20 or newer.
- **Setup asks one question.** "Default (recommended)" sets up Blu (or keeps the pal you chose before), the notch, sounds, one-line summaries and open-at-login with nothing else to answer; "Customize" keeps the full set of questions. Every choice can be changed later in Dashboard → Settings.
- **The notch is on by default.** A fresh install shows the island at the top of the screen right away, whether or not the pal is visible; setup's question now recommends "Always" (it used to recommend "only when the pal is hidden", so new installs saw no notch while the pal was up). Change it any time: tray → Notch, or `dotpals notch --auto` / `--off`.

### Fixed

- **The notch's Story tab could go blank in Detailed view**: a request that changed code only through a command (`sed -i`, say) and ran no tests made a "Not tested" warning with no step attached, and building its tooltip failed, which emptied the whole column (the pal's Summary had the same line). The warning now points at the command that changed the code, and the notch leaves out a block that fails to build instead of blanking the column.
- **The dashboard and the pal froze (“Not Responding”) for a while after start** on a big history: they redrew on every one of thousands of replayed entries. The bridge now says when the replay is over, and each draws once.
- **Ghost dotpals processes** when a second copy started (a hook launching the pal while it was already running): the second copy exits at once instead of a quit that could hang.
- **The pal could sit half off the screen**, hiding its × and other buttons. It keeps itself inside the display now, and a one-time hint by the × says how to hide it (×, or Ctrl+Alt+P) and that it stays in the tray.
- **Updating didn't take effect while the pal was running.** `dotpals setup` on a machine with a pal still open just brought the old window back, so the new code never ran. Setup now asks the running app to quit (`POST /api/app/quit`, desktop app only) and starts the new one, also when the version number is the same (a fix installed from a branch).
- **The notch's minimize button sometimes needed two clicks.** It was an on/off switch whose icon changed, and only switching it on closed the island; a "just finished" alert on show also kept it open. Now – always minimizes and closes it in one click, and the bar comes back by itself the next time agents work.
- **Setup could say the desktop runtime was installed when it wasn't.** npm finished without Electron's program files (npm 12 skipped its download step; it can also fail on files an old pal still holds). Setup now runs that step itself when they're missing and checks Electron is really there. It also no longer puts the install folder into a shell command (a `DOTPALS_HOME` with `$()` or `&` in it was unsafe), and no longer prints a Node 24 deprecation warning.

Found by checking real requests by hand for the accuracy set:

- **Long commands lost their end**, so a test run at the end of a long command (`node fix.js && npm test`) wasn't seen. Every agent's commands now keep their start and their end.
- **"Deleted files with a recursive delete" for a temp folder in a variable**: `T=$(mktemp -d); …; rm -rf "$T"` and `rm -rf "$S/x"` with `S` set to a temp path are now a quiet note.
- **"Stopped trying" when the tests were fixed**: a failing single test file followed by a full test run that passes (`npm test`) now counts as fixed.
- **A question before a last sentence** ("Shall I keep going? That's the X and the Y.") now reads as "Finished with a question for you".

### Added

- **Long sessions keep their context.** A session holds at most 1,500 steps; past that, dotpals used to drop the oldest steps, losing the original request. Now it drops look-ups first and keeps what matters: the first request and the latest four, the newest plan and its updates, the latest test run, commit and turn ending, and the steps that changed the 30 most recent files. The saved history uses the same rule. A trimmed session is still not a full record; a request from early on may keep only its prompt and a few steps.
- **Better `/compact` notes:** the original request and constraints (multi-line kept), the last three instructions with newer ones overriding older ones, full file paths, and real test evidence (passed, failed, still running, or changed since the last run).
- **How accurate is it?** 21 real requests and 145 claims, checked by hand against what happened (`test/accuracy/cases`). `npm run accuracy` prints the score and every wrong claim: 94.5% right, 4 wrong, 4 unsure, no false "risky" warnings. The tests fail if a claim that's right turns wrong. `scripts/accuracy-capture.mjs` turns your own requests into cases: one project's sessions only, prompts left out, paths, keys and emails removed.
- **Code changed through commands counts as a change.** `sed -i`, `> file`, `>> file`, `tee` and scripts that write a file they name (`writeFileSync`, `open(…, 'w')`, `write_text`) now get a "Ready to merge?" verdict and count for "tests ran after the last change", in folders without git too.
- **Git checks what really changed.** When a request starts, dotpals notes the state of the project's git repository; when it ends, it compares. The recap's Changed / Wrote / Deleted lists now come from git, so files changed by commands (`sed -i`, `node -e`, a code generator, a formatter) and commits show up too, marked "Changed by commands, not file tools". A request that changed code only through a command still gets a "Ready to merge?" verdict. When another agent was working in the same repository meanwhile, the card says some changes may be theirs; when the agent edited files but git shows nothing changed, it says so. Only file names and times are read, nothing is written, and it works for every agent. Switching branches isn’t counted as a change: only commits made during the request are.

## [0.9.3] - 2026-10-01

### Added

- **Ready to merge?** Each finished request that changed code gets a verdict: "✅ Ready to merge" when tests ran after the last change and passed, nothing is left failing and nothing risky happened; otherwise "⚠ Not ready to merge" with the reasons ("No tests ran", "Changed b.js after the last test run", "Tests are failing", "Changed .env", "Committed without a passing test run"). In the pal, the notch, the dashboard and the copied recap.
- **Why it stopped**, in plain words: "Stopped trying: `npm test` still failed after 3 tries", "Said it was done, but the tests are failing", "Finished with a question for you", "Stopped with an error: …", "Cut off before it finished", "Waiting for you".
- **Failing test names**, next to the counts: "1 failed, 47 passed: test_locked_failure_does_not_block_requested_work" (in the chapter, the Simple sentence and the recap). Retries of the same failure are one line in the recap.
- **Two agents, one file.** When an agent is about to change a file that another agent session changed in the last 10 minutes, and that session is still at it, dotpals says so before they undo each other's work. **Claude Code can be stopped before the edit**: a new PreToolUse hook, only for Edit, Write, MultiEdit and NotebookEdit (`bridge/guard-hook.js`, in the foreground; the activity hook stays async), asks the bridge and gets Claude Code's own `permissionDecision`. **Ask me first** (the default) shows Claude Code's permission prompt with the reason, "Codex (api) changed billing.ts 2 minutes ago. Edit anyway?"; **Tell Claude** denies the edit and tells Claude "… Re-read the file first, then decide."; **Off**. It asks once per change of the other agent's, so the next try goes ahead, and it fails open: no bridge, or no answer within 1.5 s, and the edit goes ahead as usual. **Every other agent** (Codex, Cursor, Gemini CLI…) can't be stopped, since dotpals only follows what it did: the notch shows an alert ("Codex is editing billing.ts, which Claude (shop) changed 2 min ago") and the pal says it, with a desktop notification, once per file and pair of sessions per 10 minutes. Paths are compared without caring about case or slash direction, relative ones from each session's own folder; a session's own helpers don't count, nor do reads, failed edits or sessions that have gone to sleep. A paused edit shows "Paused: Codex (api) changed this file 2 minutes ago" in the pal's Tools and the dashboard's Log. Settings → Two agents, one file (`conflictGuard`: `ask`, `tell` or `off`; `conflictMinutes`, default 10), and a setup question. New: a `conflict` event, `POST /hook?guard=1`, `bridge/guard.js`.
- **Hand-off: Continue in Codex, Claude or Gemini, or Copy.** **Continue in ▾** on a session (in the pal's header, the notch's Story tab and the dashboard's session) writes a hand-off note from the session's record: the original ask and the last request, the latest request's recap with its evidence, the requests before it in a sentence each, the files changed, how the tests stand (with the failing output), what's left on the agent's plan, what's worth a second look and the agent's last message. It's saved to `~/.dotpals/handoff/<id>.md`, and the agent you pick (Codex, Claude Code or Gemini CLI, whichever are installed) opens in a **new** terminal window in the session's project folder, told to read that file and continue: Windows Terminal or a console window on Windows, Terminal on macOS, gnome-terminal, konsole or x-terminal-emulator on Linux. **Copy** puts the note on the clipboard instead. It can't type into an agent that's already open. Nothing from the session goes through a shell: the note is a file, the prompt only names it, the folder is the one the session itself reported (never one from the request) and only those three agents can be started. New: `POST /api/handoff { session, agent }`, `GET /api/handoff/agents`, `bridge/handoff.js`, `bridge/ui/handoff.js`.
- **The copied recap separates what happened, with evidence.** **✅ Ran successfully**, **❌ Failed**, **❔ Unclear** and **⚪ Not run** are listed apart, and each claim shows its command, the result it was read from ("Tests: `npm test` → 48 passed") and the step's ID, which the dashboard's search opens. A failure that was retried says "(fixed on try 2)". Quick look-ups (`ls`, `grep`, `git status`) aren't counted as failures. Suggested in a reply on X.
- **Setup asks a few choices in the terminal**: your pal, sounds, the notch, Simple or Detailed, approving from the pal, sharing between agents, double-checking test results (Off, Local Laya, or Cloud Jev with the key typed hidden), Claude's usage limits and opening at login. Enter keeps each default; `--yes` (or no terminal) asks nothing. It ends with what you chose and the next steps. The Simple/Detailed choice is a setting now (`storyView`), and the dashboard's Requests tab has the switch too.
- **Simple and Detailed views** of the story, in the pal's Summary and the notch's Story (a switch next to the tabs; remembered). **Simple**, the new default, is one plain sentence per request ("Changed billing.ts, the tests passed after one retry, and committed and pushed.", "Changed 2 files, but it didn't run the tests.") plus the warnings that matter. **Detailed** is the chapters as before, with small steps (tool plumbing, scratch files, memory) folded into "+ N small steps". Copy copies the view you're looking at. Rules, not AI: `simple()` in `bridge/ui/story.js`.
- Deleting a temporary, scratch or build folder (`$TEMP`, `dist`, `node_modules`…) is now a quiet note, not a warning. Deleting anything else recursively still warns.
- A command now counts for what it **runs**, not for what it writes into a file or an inline script: writing a test that mentions `git push` or `rm -rf` no longer reads as "pushed" or "Deleted files". `timeout 150 npm test` counts as a test run, and a request that stopped before finishing says "Stopped before finishing: …" instead of "Working on it".
- **Test results show their evidence, and "unclear" is never a pass.** Building on [claude-referee](https://github.com/ismaildasci/claude-referee) by Ismail Dasci (MIT), whose test-output parsers, redaction rules and "done" question are adapted here, with credit in the files and in `THIRD_PARTY_NOTICES`.
  - Each test run says where its result came from: "Tests passed · 48 passed", "Tests failed · 1 failed, 47 passed" (from the output's summary) or "Tests passed (exit code only)". The test chapter says it too: "npm test · 48 passed".
  - Summaries are read for jest, vitest, mocha, `node --test` and TAP, pytest and unittest, go test, cargo test, dotnet test, Maven, Gradle, Deno, Bun, PHPUnit and RSpec (`parseTestOutput()` in `bridge/ui/testout.js`). A failure marker anywhere beats a passing line.
  - **Tests unclear**: zero tests ran or all were skipped ("Tests unclear: no tests actually ran", a common false green), the exit code says passed but the output shows a Traceback or `Error:` lines, or the exit code says failed but the output looks fine. Unclear never counts as passed: the request is flagged and a commit after it isn't "tested". `testVerdict()` in `bridge/ui/story.js`; `testPassed()` still returns true, false or null.
- **Double-check unclear test results** (Settings, off by default). A checker looks at an unclear run once and decides, with a probability: 0.7 or more is passed, 0.3 or less failed ("Tests passed · checked by Jev, 94% sure"). Clear results are never sent. It gets 5 seconds and fails open ("couldn't check"); the same output is never asked about twice. **Recent checks**, under the setting, lists each one: the test run, why the rules weren't sure, what the checker said and how sure it was, how long it took, and the end of the output it looked at, with a link to the run in its session's log. Each check also shows where it happened: a badge on the test run in the session's Log and the pal's Tools tab ("Jev ✕ 78%"), why it was asked and what the checker said when you open it, and a **Test checks** tile on the dashboard's Overview (how many, what they said, how fast).
  - **Local**: [Laya](https://huggingface.co/convaiinnovations/laya) by Convai Innovations, on your computer. Nothing leaves your computer. **Set up Laya** is one click (or `dotpals laya` in a terminal): dotpals finds Python 3.10+, makes its own Python environment in `~/.dotpals/laya`, installs `laya[serve]` there, and runs `laya-serve` on `127.0.0.1` only, with live progress. The first time downloads a few GB (PyTorch and the model). After that dotpals starts Laya whenever the checker is on Local and stops it when you choose something else or quit; **Stop**, **Start** and **Remove Laya** are on the same page (`dotpals laya --remove`). Without Python it says so and links to python.org. Running your own `laya-serve` still works, under *Advanced: use my own Laya server*. New: `checker.layaManaged`, `checker.laya` (its status) in the settings, a `laya` event, and `POST /api/checker/laya/setup|start|stop|uninstall` (`bridge/laya.js`).
  - **Cloud**: TypeSafe's Jev, with your API key, through TypeSafe's official SDK (`@typesafe-ai/sdk`, a new optional dependency, loaded only in this mode). The test output is sent after removing anything that looks like a password, key, email or IP address. The key is write-only on the Settings page (it shows "Saved ••••1234"), `TYPESAFE_API_KEY` works too, and `config.json` is now written readable by you only on macOS and Linux.
  - **Test connection** sends one tiny request. `POST /api/checker/test`; the answer is on the entry as `check`.
- Poke a pal three times quickly and it gets dizzy, as before, and now says so ("Whoa, too many pokes at once!"), in the pal window and the notch.
- **A light theme for the website** (the landing page and the docs). It follows your system setting, and a sun/moon button in the header switches it, remembered for next time. Mockups of the app (the notch, the pal's window, the terminal) stay dark, like the real thing.

### Changed

- Long command output keeps its start and its end ("… (12480 characters cut) …"), instead of only its start, so a test summary printed last isn't lost (`clipEnds()` in `bridge/activity.js`, used by every adapter and for `POST /event` output).
- The website shows its visitor count on the home page ("1,284 visitors so far"), instead of counting with Vercel Web Analytics. Each browser counts once, the first time it visits, using a public counter that keeps only the number. No cookies, nothing about the visitor is sent, and the line stays hidden if the counter is down. The app still sends nothing anywhere, unless you turn on the cloud test checker above.

### Fixed

- **From the pull request's reviews** (Copilot, CodeRabbit and Sentry's Seer review bot):
  - "Ready to merge" when one test target failed and a different one passed. A test or build that failed and never passed now blocks it ("`npm run test:unit` failed and wasn't fixed").
  - A retry that failed by its counts (exit code 0) got its own ❌ line in the recap. It now folds into the first one.
  - "Changed system permissions" or "Force-stopped programs" for a `grep "sudo"` or `grep "Stop-Process"`. Quoted text no longer counts for these two.
  - Hand-off notes are saved readable by you only.
  - "Copied ✓" showed even when the clipboard refused. The menu now says it couldn't copy.
  - A pre-release install (`0.9.3-rc.1`) no longer counts as up to date with the release.
  - Hand-off on Windows starts the agent from its full path on PATH. `cmd` looks in the current folder first, so a project with its own `codex.cmd` could have run instead.
  - A request still running no longer reads "Cut off before it finished" in the dashboard, a copied recap or a hand-off note.
  - `xargs -n 1 rm -rf`, `sudo -u root rm -rf …` and `timeout -s KILL 30 …`: a wrapper option's value no longer hides the command, so the warning shows.
- **Four wrong lines in the copied recap**, found by checking a real one against what happened:
  - Tests piped into another command (`npm test | grep fail`) were "passed (exit code only)", but the exit code was grep's. They're now ❔ unclear, unless the output has counts.
  - "Changed system permissions" came from the word `sudo` inside a `node -e "…"` script. Code in another language no longer triggers the whole-line rules; `bash -c "…"` still does.
  - Scratch files outside the project were listed under Wrote. They're now counted: "Also touched 2 files outside the project".
  - A failed test run wasn't linked to the run that fixed it when the two commands differed only in their pipes, or when the failure showed in the counts but the exit code was 0. Both now show "(fixed on try 2)".
- **Is the checker working?** A status line under the checker says "Jev is working · answered 4 min ago in 227 ms" or "Jev isn't answering: TypeSafe didn't accept the API key · since 4:10 PM", from its answers, Test connection and a heartbeat (on start, when the setting changes, then every 30 minutes; for Jev that's the free model list). Recent checks starts with why it's rarely asked ("82 test runs · 79 settled by the rules · 3 unclear → 2 checked"), and the Overview's Test checks tile shows a green or red dot while a checker is on.
- **Test connection said the TypeSafe SDK wasn't installed** when the pal had been opened by the Claude Code plugin: the plugin started dotpals from its own folder, which doesn't have what setup installs. The plugin now opens the installed copy (`~/.dotpals/app`) when there is one, the checker also looks for the SDK there, and an **Install it** button next to Test connection installs it in one click when it's missing.

## [0.9.2] - 2026-09-30

### Added

- **Was it tested?** A green result from before the latest edits no longer looks like a check of the current code. Ideas from [@magpiehoard](https://x.com/magpiehoard).
  - A finished request that changed code warns **"Not tested: changed 2 code files, and the agent ran no tests"**, or **"Changed app.tsx after the tests passed: not tested since"**. It also warns when the agent committed without a passing test run after the last change.
  - The pal's Summary and the notch's Story show one line for the session: "Tests passed at 7:08 PM · 3 files changed since", "No tests run by the agent", "Tests failing", plus whether the last commit was tested.
  - A test run's result comes from its output when it says ("ℹ fail 0", "5 passed", "test result: ok"), not only the exit code. A command like `npm test && restart` that fails after the tests passed no longer reads as "Tests failing". A command counts as a test run only when it runs one (`cd app && npm test`), not when it just mentions `npm test`.
  - Docs, images and lockfiles don't count as code. Only tests the agent ran count, because dotpals can't see the ones you run yourself or in CI. `testState()` and `testLine()` in `bridge/ui/story.js`.

### Fixed

- Code blocks in an agent's reply disappeared: **Copy** dropped them (it now keeps the reply as Markdown, as the agent wrote it), and on screen they were cut out (they now show their contents).
- A Claude Code prompt with pasted text showed the paste's raw `<pasted_content id="…">` wrapper in its title. Now the title is what you typed plus "[pasted text]", or "Pasted: <its first line>" when you only pasted.

### Changed

- The website counts its visitors with Vercel Web Analytics (no cookies, nothing that identifies you), and its privacy page says so. The app itself still sends nothing anywhere.
- The README and the feature guide cover retries, "Was it tested?", search by ID and minimizing the notch.

## [0.9.1] - 2026-09-30

### Added

- **Retries**: when a step fails and the agent tries the same thing again (the same file, command or tool call), dotpals links the tries. In the pal's Tools tab and the dashboard's Log, a failed step says **fixed on try 2** or **still failing after 3 tries**, a retry says which try it was, and opening either shows every try with its result. You can click a try to jump to it. The story says it too: "1 edit failed, fixed on the next try". `retries()` in `bridge/ui/story.js`.
- **Search by ID** on the dashboard: paste a step's ID (the agent's own tool-call ID, e.g. `toolu_…`) and it opens that session's Log on that step. Each step shows its ID.
- **Minimize the notch**: a **–** button in the open notch hides the slim bar while agents work, so the top of your screen stays clear. It's remembered. When an agent needs you, the notch still opens by itself, and hovering the top edge still brings it up. Click the button again (now a small bar icon) to keep the bar on screen.

### Fixed

- In small mode, the round bar's buttons (⤢, ×, the session chips) could stop taking clicks: the window stayed see-through after Windows stopped telling the page where the mouse was. The app now decides itself, from the real cursor position. It also works on Linux now.
- The notch's pal button now switches the pal on and off: it brings the small pal back, waving, when it's hidden, and puts it away when it's on screen. Before, it did nothing while the pal was already showing. The icon shows which one it'll do (eyes open: on screen).

## [0.9.0] - 2026-09-30

### Added

- **Notch 2.0**: the notch is rebuilt around a small state machine (`bridge/ui/notch-state.js`, pure and tested) and comes in four sizes:
  - **hidden**: a thin, invisible strip at the top edge, when nothing is running or you've been away for 3 minutes,
  - **peek**: hover that strip and a small island peeks out; rest on it a moment to open it,
  - **bar**: mini pals for each agent, the current step and a usage ring; hover for about 200 ms, or click, to open,
  - **open**: 640 px wide, with a big pal on the left, one card on the right, a column of mini pals for the other agents, and **Now** and **Story** tabs.
- **Now** tab: a live diff of the file the agent is editing, with a language chip and the newest line typing in (`bridge/ui/notch-diff.js`), or a checklist of its steps; then its plan, context, helpers and your usage. An approval card with **Deny** (Ctrl+Alt+N) and **Allow** (Ctrl+Alt+Y), ⌘⌥N and ⌘⌥Y on macOS. These shortcuts are held only while the card is showing. A done card (about 5 s) and an error card (about 8 s).
- **Story** tab: today's totals with Copy today, the plan, helpers, the context window with Copy /compact, the "Using" row, the two-agents-one-file note, and the last few requests as chapters you can expand.
- **The pal's faces**: expression eyes (happy, closed, wide, ×, spinning spirals, hearts and sparkle-stars) that swap in with the mood, behind a blink. New `pal.emote(name, ms?)`, `pal.greet()`, `pal.burst(kind?, count?)`, the read-only `pal.tiny`, and static `DotPal.pointAt(x, y)` and `DotPal.emotes`.
- New actions: `hop`, `jitter`, `hello` and `dizzy`.
- `CharacterDefinition.eyes` (`at`, `r`, `ink`, `glow`, `own`) and the `.dp-eyes` class hook, so your own characters get expression eyes. Every built-in character and custom pal has them.
- Particles are drawn as SVG, so they look the same everywhere. An action's `particles` takes a shape name: `heart`, `sparkle`, `star`, `sweat` or `z` (any other text still works).
- The `lean="none"` attribute, the `--dp-glow` CSS variable (a soft light behind the pal in its state's color; set it to `transparent` to turn it off), and the `tiny` attribute, set by itself under 48 px (no fur, bigger eyes).
- The `dotpal-poke` event, `{ count }`, on every click.
- Reactions: the pal blinks when you hover it, gets heart eyes when you rest the mouse on it for 2 s, makes a "hey" face when you click, and gets dizzy after 3 quick clicks.
- **A new launch video** with sound (47 s, filmed from the real app), attached to the release, and a new README GIF.

### Changed

- **The notch opens and closes by itself, sensibly.** Alerts open it, one at a time. One that needs you shows even when you're away and stays until you answer. Opened by you, it closes 8 s after the pointer leaves (it covers tabs and title bars), or after a quiet minute with the pointer resting on it, with a shrinking line for the last seconds. Esc closes it, but only while the pointer is over it, so it never takes Esc from your editor.
- **The notch's window lets clicks through everywhere except the island**, and the peek never takes a click. The window gets the cursor position and your idle time from the app, since it never takes focus.
- The notch opens with a spring and closes cleanly, its content fades between views, and it respects `prefers-reduced-motion`. The when-to-show modes (auto, always, off) are unchanged.
- The notch dismisses a session from the open view ("× Dismiss" under the agent's pal, on hover), as well as from the × on the session's tab in the pal.
- State entry moves: `waiting` hops, then bounces (it used to wobble); `error` jitters; `done` jumps with sparkles; and after 90 s of work the pal breaks a sweat now and then.
- `during()` plays `jitter` on failure instead of `shake`.
- Moods, idle loops and actions blend into each other instead of snapping.
- With reduced motion, the pal keeps its faces and blinks but skips the big moves.

## [0.8.1] - 2026-09-30

### Fixed

- Share with your agents: the hook now works out the project name the same way the bridge does (either slash style), so notes reach sessions on macOS and Linux too.

## [0.8.0] - 2026-09-30

### Added

- **Share with your agents** (off unless you turn it on in Settings): when a Claude Code session starts, it gets a short note about the other agents that worked in the same project in the last 2 hours: what they changed, whether their tests pass, and whether they're still working. Later prompts only get a note when there's news. It uses the documented `additionalContext` from a new foreground hook, `bridge/context-hook.js` (3 s timeout, never blocks), and the new `GET /api/recap` route.
- **Dismiss a session**: a × on each session tab and each notch card puts that session to sleep everywhere (`POST /api/sessions/<id>/dismiss`). It comes back if the agent does something new.
- **Tools filters**: Key steps (the default: no file reads or searches), Changes, Commands, Problems and All, with counts.
- **Helpers (subagents), for any agent**: the notch and the pal list each session's helper agents, what each is doing now ("Explore · Reading src/auth.js") and a ✓ when done. They come from every agent's "start a helper" steps (Claude's Agent tool, Codex's `spawn_agent`), from Claude Code's `SubagentStart`/`SubagentStop` hooks and the `agent_id` on a helper's tool calls (so background helpers are tracked correctly), and from a new `helper` field in the generic event format: `{ "session": "s1", "helper": { "id": "w1", "name": "tester", "task": "Run e2e", "state": "working" | "done" | "error", "text": "Running playwright" } }`. There's a new `helpers` event on `/events`.

### Changed

- **Files** lists changed files first, with the folder dimmed, +adds −dels and "edited N×". Files it only read are folded away.
- Session tabs show only active sessions (on the stage, or busy in the last 30 minutes).
- The pal's bubble no longer shows your own message as a step, and it cuts text at a whole word instead of with "…".
- **Documentation**: a 10-page guide on the website (`site/guide/`: getting started, features, agents, CLI, configuration, HTTP API, the web component, architecture, privacy and security, troubleshooting) and `docs/ARCHITECTURE.md` for contributors.
- `dotpals setup` adds the `dotpals` command to your terminal (a global npm link to `~/.dotpals/app`; skip it with `--no-path`).
- Approve from the pal waits only while the pal or the notch is open (they can show the card), not for a dashboard tab alone.
- One port setting everywhere: `DOTPALS_PORT` (then `PORT`) for the bridge, the hooks and the recap hook. `DOTPALS_CODEX_DIR` also applies to usage limits, and `DOTPALS_HOME` also sets where Electron is downloaded.

### Security

- `POST /hook` and `POST /event` now refuse requests from other websites (a browser `Origin` that isn't this computer) and requests addressed to another host name, so a web page can't inject fake activity or fake approval cards.

## [0.7.0] - 2026-09-30

### Added

- **The story view** in the pal's Summary: each request reads as a few chapters, not hundreds of tool calls. For example "Changed 5 files +42 −7", "Tests failed twice, then passed", "Committed and pushed" and "Looked through 14 files". Click a chapter to see its steps. The same rules power the dashboard; see `bridge/ui/story.js`.
- **Warnings worth a second look**: changing `.env` or key files, recursive deletes, force-pushes, force-stopping programs, and the same command failing 3 times.
- **The agent's own plan, live**: Claude's to-do list (TodoWrite and tasks) and Codex's plan show with ticks and a progress bar. The pal's bubble shows the step ("2/4 · Detecting the system setting") or the chapter ("Changing files · 4 so far"). It only changes when that changes, so you can read it.
- **The notch**: an island at the top of the screen with each agent, what it's doing, its plan, its context window and your usage limits. Hover to open it. It glows amber when an agent needs you, flashes green when one is done, and shakes on errors. By default it appears when you hide the pal, so closing the pal doesn't mean losing track. It can also stay on always, or never appear: set that in the tray or with `dotpals notch [--auto|--off]`. The window is always exactly the island's size, so it never blocks clicks.
- **Usage limits**: Codex's 5-hour and weekly limits come straight from its logs. For Claude Code's, run `dotpals statusline`. It adds a status line that shares them (Claude Code gives them only to a status line), keeps any status line you already had, backs up your settings, and `--off` undoes it.
- **Context window alerts**: each session chip shows how full its context window is. The pal is surprised at 80%, worried at 90% ("it'll compact soon") and cheers after compaction. Percentages show only when the window size is known (Codex, or Claude with the status line), so there are no false alarms.
- **Using**: the skills, plugins, MCP tools and helper agents the session you're looking at has used.
- **Two agents, one file**: a note when another agent changed a file this session also changed within 30 minutes.
- **Approve from the pal**: answer Claude Code's permission prompts ("Allow Bash: git push?") with Allow or Deny from the pal or the notch. The request shows exactly what will run, with warnings such as "Force-pushes to git". Off by default; turn it on in Settings. It waits only while a pal, the notch or the dashboard is open, for up to 30 seconds (15 seconds to 2 minutes in Settings). If you don't answer, Claude asks in the terminal as usual. It uses Claude Code's documented `PermissionRequest` hook. In `hooks/hooks.json` that hook now runs in the foreground (130 s timeout) so it can answer.
- **Copy /compact**: when a session's context fills up, the pal and the notch offer a `/compact` with a note on what to keep: the goal, what's still to do, the files changed and failing tests. Paste it into the agent.
- **Avatars in the notch**: each agent shows its own live pal in a round badge, in the pal, in the notch and on the landing page.
- **Landing page** in `site/`, using the real live pals. `site/build.mjs` builds it for any static host. `vercel.json` hosts it on Vercel, and there's a GitHub Pages workflow you can run by hand.

### Changed

- **Only active sessions in small mode**: agents working, waiting or busy in the last two minutes. When none are active, the most recent one shows.
- **Quiet pals doze off** after 3 minutes and wake on the next event. After 15 minutes of silence (an hour if it's waiting for you) the bridge ends the session and its pal leaves. The bridge is now the only thing that decides this.
- Speech bubbles stay inside the window, with the arrow still pointing at the pal.
- `dotpals status` lists every agent integration.

### Added: dashboard and more agents

- **More agents**: Cursor, Gemini CLI, OpenCode and GitHub Copilot CLI. Each is a small adapter "package" in `bridge/adapters/`, listed in `bridge/adapters/index.js`.
- **Agents page** in the dashboard. It has one card per agent showing:
  - whether the agent is installed and whether it's connected
  - its last event, and an on/off switch
  - what it connects through
  - **Connect** and **Disconnect**. Connect backs up the agent's config first and merges into it; Disconnect takes out only what dotpals added
  - **Send a test event**, which runs the real hook command and makes a pal say hello

  The **Any agent** card has copy-paste snippets for curl, PowerShell, Node, Python and the shell.
- **Requests read as a story**: in Sessions, each request shows a few chapters instead of a tally, like "Changed 4 files +13 −5", "Tests failed once, then passed" or "Committed, pushed and released v0.6.0". Click a chapter to see its steps. Things worth a second look are called out, such as "Changed .env, which usually holds secrets" or "Force-stopped programs".
- **Sessions over time** on the Overview: one lane per session, colored by agent. Each request is a bar split into its chapters. Hover a bar for details, click it to open the request. A "now" line shows the current time, and there's a table view.
- **Map** page:
  - **Where agents crossed paths** lists files changed by two sessions, e.g. "dashboard.html · Claude (Dot) then Codex (Dot) · 29 min apart", with links to each request.
  - A folder tree of every file changed, with a bar for how often, colored by agent. Files two agents touched get a "2 agents" badge.
  - Each session with the helper agents it started.
- `agents` setting in `~/.dotpals/config.json`, e.g. `{ "agents": { "cursor": false } }`.
- Bridge API:
  - `GET /api/agents`
  - `POST /api/agents/<id>/connect`, `/disconnect` and `/test`
  - `GET /api/usage`
  - `POST /hook?agent=<id>`
  - a `context` event on `/events` with how full each session's context window is
- `bridge/hook.js <agent>` forwards another agent's hook events. `DOTPALS_CURSOR_DIR`, `DOTPALS_GEMINI_DIR`, `DOTPALS_OPENCODE_DIR`, `DOTPALS_COPILOT_DIR` and `DOTPALS_CODEX_DIR` point dotpals at other config folders.

### Changed

- The agent cards moved from Settings to the new Agents page.

## [0.6.0] - 2026-09-30

### Added

- **Make your own pal**: in the dashboard's Settings, pick a body (6), eyes (6), something on top (9), any color, fluffy or smooth, and a name. The floating pal switches as soon as you save. **Surprise me** rolls a random one. In code: `registerCustom(spec)` from `dotpals` or `dotpals/custom`.
- **Every Claude Code session shows up**: dotpals now also follows the transcripts in `~/.claude/projects`, so sessions that started before the plugin was installed (or without it) appear too. `DOTPALS_CLAUDE_LOGS=0` turns this off.
- In small mode, every agent gets its own pal, side by side, and the round bar names each one ("Claude", "Codex", or the project when one agent runs twice). Click a name to open that session.

### Changed

- The round bar sits just above the pal or its speech bubble, instead of at the top of the window with a gap.
- In small mode, clicks on the empty space around the pal go through to the window underneath (Windows and macOS).
- macOS: the pal lives in the menu bar instead of the Dock. Linux: turned on transparent windows.

## [0.5.0] - 2026-09-30

### Added

- **One-command setup**: `npx --allow-git=all github:rikinshah787/dotpals setup` installs the pal, adds the Claude Code plugin, picks up Codex, starts at login and opens the dashboard. New `dotpals` command with `start`, `dashboard`, `status` and `bridge`.
- **Dashboard**: an Overview (requests, files changed, commands, agent time, requests per day, by project), Sessions (every session's requests, files and full log, with search and export to Markdown or JSON) and Settings.
- **Settings**, shared by the pal and dashboard in `~/.dotpals/config.json`: character, sounds, notifications, history on or off, how long to keep it, clear history, and following Codex.
- In small mode, a round bar above the pal shows each session as an icon, with expand and close.
- A 27-second demo video in `docs/`.

### Fixed

- Dragging the pal no longer makes the window grow with display scaling.
- Prompts no longer include the editor's hidden context (such as "the user opened file X").

### Security

- The bridge only answers requests addressed to localhost (blocks DNS-rebinding pages), and settings can only be changed by requests that carry a custom header, which other websites can't send.

## [0.4.0] - 2026-09-30

The first public release.

### Added

- A floating desktop pal built with Electron. It stays on top of your other windows, has a tray icon, and you can show or hide it with `Ctrl+Alt+P`. Drag the pal to move it anywhere on screen.
- **Summary** tab: one card per request, with what you asked, what the agent said it did, and a plain tally of changed files, commands run (and failures), skills and tools used. **Show steps** lists each step as a short sentence.
- **Tools** tab: every tool call. Click any row to see its details, including diffs for edits and the output of commands.
- **Files** tab: every file read, changed, created or deleted, with diffs.
- **Today** bar: requests, files changed, commands and agent time today, with **Copy today** for a standup note.
- **Copy** on any request, which copies it as Markdown for a PR description or commit message.
- History across restarts (the last week, in `~/.dotpals/history.json`; `DOTPALS_HISTORY=0` turns it off).
- Desktop notifications when the agent finishes a long request or waits for your OK.
- Claude Code adapter that uses hooks for live updates and reads the session transcript to fill in history, so the feed is complete even if you open the pal partway through a session. Slash commands and skills show up by name.
- Codex adapter that follows Codex's session logs, with nothing to set up on the Codex side.
- A generic `POST /event` format so any agent harness can drive a pal and add to its activity feed.
- One tab per session when several agents are running at once.
- Sounds for key moments, such as when a turn finishes or the agent is waiting for you.
- Tests (`npm test`) and CI on Windows, macOS and Linux.

### Changed

- Livelier pal animations: thinking pals glance around and sway, working pals scan like they're reading, and busy pals blink more.

## 0.1.0

The first internal version: the `<dot-pal>` web component, and a Claude Code bridge that turns hook events into pal states.

[Unreleased]: https://github.com/rikinshah787/dotpals/compare/v0.14.0...HEAD
[0.14.0]: https://github.com/rikinshah787/dotpals/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/rikinshah787/dotpals/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/rikinshah787/dotpals/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/rikinshah787/dotpals/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/rikinshah787/dotpals/compare/v0.9.6...v0.10.0
[0.9.6]: https://github.com/rikinshah787/dotpals/compare/v0.9.5...v0.9.6
[0.9.5]: https://github.com/rikinshah787/dotpals/compare/v0.9.4...v0.9.5
[0.9.4]: https://github.com/rikinshah787/dotpals/compare/v0.9.3...v0.9.4
[0.9.3]: https://github.com/rikinshah787/dotpals/compare/v0.9.2...v0.9.3
[0.9.2]: https://github.com/rikinshah787/dotpals/compare/v0.9.1...v0.9.2
[0.9.1]: https://github.com/rikinshah787/dotpals/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/rikinshah787/dotpals/compare/v0.8.1...v0.9.0
[0.8.1]: https://github.com/rikinshah787/dotpals/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/rikinshah787/dotpals/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/rikinshah787/dotpals/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/rikinshah787/dotpals/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/rikinshah787/dotpals/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/rikinshah787/dotpals/releases/tag/v0.4.0
