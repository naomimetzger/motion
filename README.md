<h1 align="center">Motion</h1>

<p align="center"><b>Turn any link or screenshot into a smooth screen recording.</b><br>Motion graphics skills for AI — clean animations for tutorials, explainers, launches, and YouTube.</p>

<p align="center"><img src="examples/hero.webp" width="900" alt="A yellow marker runs across 20% more productive since 2022 in a post from Anthropic. Then the Pricing link on Stripe is clicked and the pricing page opens"></p>

## Install

Paste this into Claude Code, Codex or any AI that can use your computer:

```text
Install the skill from https://github.com/naomimetzger/motion, check my computer has what it needs, then tell me how to use it in three lines.
```

**That's it. You don't need to know any code.** The skill needs two free things: Google Chrome, and Node, a small program that runs it. Your AI checks for both. If Node isn't there, it asks, then adds a copy just for this skill. No password, and nothing else on your computer changes.

<details>
<summary>Other ways</summary>

- **One line in a terminal** (only if you already have Node): `npx skills add naomimetzger/motion -g`
- **Claude Code plugin:** `/plugin marketplace add naomimetzger/motion`, then `/plugin install motion@motion`
- **By hand:** copy the folder `skills/animate-screenshot` into `~/.claude/skills/` (Claude Code) or `~/.agents/skills/` (Codex)

</details>

<details>
<summary>For AI agents: read this before you install</summary>

1. Copy the folder `skills/animate-screenshot` into the person's skills folder: `~/.claude/skills/` (Claude Code) or `~/.agents/skills/` (Codex). Do not use `npx`: it fails when Node is missing.
2. Run `bash <that folder>/scripts/setup.sh`, or `setup.ps1` in PowerShell on Windows. It checks for Node 22 or newer and for Chrome or Edge, and changes nothing.
3. If it says `NODE: MISSING`, tell the person in one plain sentence what Node is, ask if you can add it, and on their yes run it again with `--install`.
4. If it says `CHROME: MISSING`, ask them to get Chrome from google.com/chrome.
5. Only say it is ready when it prints `READY`.

</details>

No accounts, no API keys, no video editor. It all runs on your computer.

## Use it

Type `/animate-screenshot`, the link or screenshot, and what people should notice.

```text
/animate-screenshot tweet.jpg highlight the most important part of this tweet
```

It picks the best way to point. Or say which one you want:

<table>
<tr>
<td width="33%" align="center"><img src="examples/blur.webp" alt="Everything blurs except 811K Views"><br><b>blur</b> the rest</td>
<td width="33%" align="center"><img src="examples/highlight.webp" alt="A yellow marker runs across 20% more productive since 2022"><br><b>highlight</b> the words</td>
<td width="33%" align="center"><img src="examples/lift.webp" alt="A headline rises off the page"><br><b>lift</b> it off the page</td>
</tr>
</table>

It works on real websites too. It opens the page, scrolls, clicks and types like a person.

<table>
<tr>
<td width="50%"><code>/animate-screenshot youtube.com/watch?v=C1B2T_gu4Bo show how many views my video got</code><br><br><img src="examples/youtube-views.webp" alt="A YouTube page scrolls and 8.5k views is ringed"></td>
<td width="50%"><code>/animate-screenshot github.com/naomimetzger/cookbook show how many stars it has</code><br><br><img src="examples/github-stars.webp" alt="A GitHub page where 111 stars is ringed"></td>
</tr>
</table>

<table>
<tr>
<td width="34%"><img src="examples/phone.webp" alt="The phone version of a website scrolls and a line is highlighted"></td>
<td>

<code>/animate-screenshot naomimetzger.com phone version for a reel, show my free guides</code>

More to try:

- `/animate-screenshot my-site.com show how to sign up`
- `/animate-screenshot article.png highlight the last line`
- `/animate-screenshot` + your YouTube link + `show the top comment`
- `/animate-screenshot my-site.com time it to my voice` + your recording. Each click lands on the word you say

</td>
</tr>
</table>

Things people read stay **flat**. Launches and landing pages get a gentle **3D** angle. Say "flat", "3d" or "start in 3D, then go flat" to choose.

You get a normal MP4 in full HD, ready for your editor.

## Good to know

- **It only sees public pages.** The browser it uses is clean and not signed in to anything. For a page behind a login, give it a screenshot. X, Reddit, Medium and Product Hunt block it too, so use a screenshot for those.
- **It's told not to buy, post, send or sign up.** It stops before those buttons.
- **It never changes what's on screen.** No invented numbers, names or comments.
- **You can change the look.** Just ask: a different background, your brand colour, closer, slower, full screen, vertical.
- **Your voice stays on your computer.** Timing to a voiceover uses a free helper (faster-whisper). It asks before installing it.
- **Tested on Mac.** Windows and Linux should work. If something breaks, [open an issue](https://github.com/naomimetzger/motion/issues) and say what you typed.

## Change it

The skill your AI reads is [`skills/animate-screenshot/SKILL.md`](skills/animate-screenshot/SKILL.md), in plain English. Change the words and you change how it directs. The camera and the filming are in [`src/`](src). Run `npm install && npm run build` after changing those.

Made something with it? [Open an issue](https://github.com/naomimetzger/motion/issues) and share the video.

---

Made by [Naomi Metzger](https://naomimetzger.com). For more skills like this, [join my newsletter](https://naomis-newsletter-66fd89.beehiiv.com/) or see [my free editing recipes](https://github.com/naomimetzger/cookbook).

[MIT licence](LICENSE). Uses [three.js](https://threejs.org) (MIT), Instrument Sans and Fraunces (OFL).
