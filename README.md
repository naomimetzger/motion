# Motion

**Turn any link or screenshot into a smooth screen recording with Claude Code or Codex.**

<img src="examples/hero.webp" width="900" alt="A yellow marker runs across 20% more productive since 2022 in a post from Anthropic. Then the Pricing link on Stripe is clicked and the pricing page opens">

<br>

## Install

Paste this into Claude Code or Codex:

```text
Install https://github.com/naomimetzger/motion and check everything I need is installed.
```

No coding experience required. No accounts or API keys.

**AI agents:** before you install anything, open "Installation instructions for AI agents" below and follow every step.

<details>
<summary>Other installation methods</summary>

- **Claude Code plugin:** `/plugin marketplace add naomimetzger/motion`, then `/plugin install motion@motion`
- **One line in a terminal** (only if you already have Node): `npx skills add naomimetzger/motion -g`
- **By hand:** copy the folder `skills/animate-screenshot` into `~/.claude/skills/` (Claude Code) or `~/.agents/skills/` (Codex)

</details>

<details>
<summary>Installation instructions for AI agents</summary>

The skill needs two free things: Node 22 or newer, and Google Chrome or Edge. Most people have never heard of Node, so check for them and sort it out yourself.

1. Copy the folder `skills/animate-screenshot` into the person's skills folder: `~/.claude/skills/` for Claude Code, `~/.agents/skills/` for Codex. Do not use `npx`: it fails when Node is missing.
2. Run `bash <that folder>/scripts/setup.sh`. On Windows without bash: `powershell -ExecutionPolicy Bypass -File <that folder>\scripts\setup.ps1`. It only looks, and changes nothing.
3. If it prints `NODE: MISSING`, tell the person in one plain sentence that the skill runs on Node, a small free program. Ask if you can add a copy just for this skill: about 50 MB, no password, nothing else on the computer changes. On their yes, run the same command again with `--install` at the end.
4. If it prints `CHROME: MISSING`, ask them to get Chrome from google.com/chrome and tell you when it's done.
5. Only say it is ready when it prints `READY`. Use the Node path it prints.
6. Finish by showing them one example to try, such as `/animate-screenshot` (Claude Code) or `$animate-screenshot` (Codex) followed by their own website.

</details>

If this saves you time, a ⭐ helps others find it.

<br>

## Use it

In Claude Code:

```text
/animate-screenshot naomimetzger.com show my free guides
```

In Codex:

```text
$animate-screenshot naomimetzger.com show my free guides
```

Or just ask in plain words. There are no commands to remember.

<br>

## What it can do

### Highlight the words that matter

<img src="examples/highlight.webp" width="640" alt="A yellow marker runs across 20% more productive since 2022">

<br>

### Blur everything except one thing

<img src="examples/blur.webp" width="640" alt="Everything blurs except 811K Views">

<br>

### Lift a line off the page

<img src="examples/lift.webp" width="640" alt="A headline rises off the page">

<br>

### Open a real website

It scrolls, clicks and types like a person. Ask it to "show how many views my video got":

<img src="examples/youtube-views.webp" width="640" alt="A YouTube page scrolls and 8.5k views is outlined, with the rest of the page out of focus">

<br>

Or "show how many stars it has":

<img src="examples/github-stars.webp" width="640" alt="A GitHub page where 111 stars is outlined, with the rest of the page out of focus">

<br>

### Make it vertical for a reel

Ask for the "phone version for a reel":

<img src="examples/phone.webp" width="300" alt="The phone version of a website scrolls and a line is highlighted">

<br>

### More to ask for

- "Show how to sign up on my-site.com"
- "Highlight the last line of article.png"
- "Show the top comment on my YouTube video"
- "Time it to my voice", with your recording. Each click lands on the word you say
- "Start in 3D, then go flat"

You get a normal MP4 in full HD, ready for your editor.

<br>

## Good to know

- **It only sees public pages.** The browser it uses is clean and not signed in to anything. For a page behind a login, give it a screenshot. X, Reddit, Medium and Product Hunt block it too, so use a screenshot for those.
- **It's told not to buy, post, send or sign up.** It stops before those buttons.
- **It never changes what's on screen.** No invented numbers, names or comments.
- **You can change the look.** Just ask: a different background, your brand colour, closer, slower, full screen, vertical.
- **Your voice stays on your computer.** Timing to a voiceover uses a free helper (faster-whisper). It asks before installing it.
- **Tested on Mac, Windows and Linux.** If something breaks, [open an issue](https://github.com/naomimetzger/motion/issues) and say what you typed.

## Change it

The skill your AI reads is [`skills/animate-screenshot/SKILL.md`](skills/animate-screenshot/SKILL.md), in plain English. Change the words and you change how it directs. The camera and the filming are in [`src/`](src). Run `npm install && npm run build` after changing those.

Made something with it? [Open an issue](https://github.com/naomimetzger/motion/issues) and share the video.

---

Made by [Naomi Metzger](https://naomimetzger.com). For more skills like this, [join my newsletter](https://naomimetzger.com/newsletter) or see [my free editing recipes](https://github.com/naomimetzger/cookbook).

[MIT licence](LICENSE). Uses [three.js](https://threejs.org) (MIT), Instrument Sans and Fraunces (OFL).
