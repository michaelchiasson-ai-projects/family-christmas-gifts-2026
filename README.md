# Family Christmas Gifts 2026

Four small apps I designed and built with AI as Christmas gifts for my family, one for each person, each shaped around how they actually spend their time.

**Open them here:** https://michaelchiasson-ai-projects.github.io/family-christmas-gifts-2026/

| Gift | For | In one line |
|---|---|---|
| [Catan Opening Trainer](#dad-catan-opening-trainer) | Dad | Practice three-player Catan openings against a simulation-based scoring model that explains every verdict, then photograph the real board on game night and grade the actual draft. |
| [Recipe Box](#mom-recipe-box) | Mom | Paste any recipe link or photo and get a clean, cookable recipe, with dinner ideas, a shopping list and a step-by-step cook mode. |
| [Odie Studio](#sister-odie-studio) | Sister | A meme and GIF maker starring Odie (my sister's dog), with an animated cartoon Odie and an arcade of three minigames that earn him outfits. |
| [Motivational Mantras](#brother-motivational-mantras) | Brother | 480 verified quotes from history and anime across 12 moods, with a quiz, quote battles, self-made training arcs and AI artwork, in a neon cyberpunk style. |

## How it was built

I built all four with Claude (Anthropic's AI model) over a series of long working conversations. My part was product direction: deciding what each person would actually use, writing the requirements, directing the look and feel, testing every build on real devices, and pushing back when something felt wrong. That included disagreeing with the Catan model's picks until the reasons held up. Claude did the research, wrote the code, generated test harnesses, and ran automated browser tests on each change before handing it back.

A few things I took away from the process:

- **Specific feedback beats general feedback.** "The model picked a 10-11-12 spot as strong production" led to a real fix (variety now scales with how much you actually produce). "It feels off" did not.
- **The AI is fastest when it can check its own work.** Every app was tested in a headless browser at phone and desktop sizes, with scripted taps and screenshots, so layout and logic bugs were caught before I saw them.
- **Explanations are a feature.** The Catan trainer and Recipe Box both show their reasoning, and that made it much easier to find where they were wrong.

The image artwork (the Recipe Box scenes and the Mantras mood art) was generated separately with an image model, using a shared style sheet and character sheet so the characters stay consistent from scene to scene.

## Shared foundations

All four apps share the same simple, durable setup:

- **Plain static files on GitHub Pages.** No frameworks, no accounts, no database and nothing to pay for. Each app is written as a handful of source files and combined by a small Python build script into one self-contained `index.html` with its fonts and code inlined.
- **Installable and offline.** Each app is a progressive web app with a manifest and a service worker. On an iPhone it goes on the home screen from Safari; on a computer, Chrome or Edge can install it. After the first visit it works with no connection.
- **Updates arrive on their own.** The service worker checks for a new version every time the app opens and switches over straight away, so nobody has to reinstall when I push a fix.
- **Private by default.** Everything a person saves stays on their own device in browser storage. The only network calls are the ones the user asks for (reading a recipe link or photo, reading a photo of a Catan board, showing a saved recipe's photo from its website, opening a Wikipedia link).
- **An About tab in every app** with a personal note, plain instructions, the prompt that produced the app, and ready-to-paste prompts the recipient can use to keep changing it with AI themselves.

---

## Dad: Catan Opening Trainer

A training game for the opening of three-player Catan: where to put your first two settlements and roads. You place a settlement and road, lock it in, and get a score out of 100 with a plain-English explanation of what the best choice was and why.

### Features

- **Match mode:** 5, 10 or 20 rounds against an AI rival at three levels (the Rookie, the Regular and the Shark), each with deliberately human weaknesses.
- **Practice mode:** any of 250 boards (it opens on a random one), any seat situation, "deal again", and a board code so you can load your real table. A prompt on the About tab turns a photo of the table into a code.
- **Five situations:** the 1st, 2nd, 5th and 6th overall picks, and the 3rd and 4th picks taken together (the hardest one).
- **Views after each round:** Compare (your pick, the model's and the rival's on one board), Model's best (placed as real pieces), Your pick, and a Heatmap that colors every legal spot from weak to strong.
- **Explanations tagged to rules:** every reason carries a tag such as T3 or T10 that opens the rule behind it, plus a factor breakdown and a forecast of how the rest of the draft is likely to go.
- **Upload your board (game night):** photograph the real table before anyone places. The photo goes to the family's Cloudflare Worker, which asks Claude to read the 19 tiles, 18 numbers and 9 harbors (each harbor as the hex and side it faces). The app rebuilds that exact board, harbors included wherever they sit on the coast, and shows it beside the photo in an editor where any tile or harbor can be fixed with a tap, with a checklist against the standard counts. On a phone the terrain, number and harbor buttons slide up as a tray along the bottom of the screen, and the page scrolls just enough to keep the tile being edited in view above it; picking a number moves straight on to the next tile.
- **Follow the real draft:** for whoever is up, the model shows its top spots and a heatmap; then you enter the spot and road they actually chose. The third seat's back-to-back 3rd and 4th picks are judged as a pair. Any pick already placed can be tapped and moved later, with every other piece left where it is.
- **Draft report:** every pick scored out of 100 against the model's best at that moment, an opening score per player, and a deliberately modest forecast of who the board favours (calibrated so a typical lead reads around 50%, never above 70%).
- **Colours:** Match and Practice use the family's usual colours (Green for picks 1 and 6, Blue for 2 and 5, Brown for 3 and 4). On game night each seat can be any of red, blue, orange, brown, white or green, since who sits first changes from game to game.
- **A warm tabletop look** with a festive background of holiday tiles, which follows the real rule that two red numbers never touch.

### How the model works

The verdicts use no AI service and nothing is computed in advance (the only AI step is reading a board photo). The boards, the opponents and the scoring are all rules in the code, and they run in the browser:

1. **Boards come from their number.** A seeded random generator lays out a standard base-game board (19 tiles, 18 number tokens, 9 ports, no adjacent 6s and 8s), so board #73 is identical on every device.
2. **Eleven tenets.** Opening strategy from player guides and strategy writing was turned into eleven weighted rules: production, resource value, scarcity on this board, variety (scaled by how much of each resource you actually produce), balance, number spread, robber exposure, ports, starting hand, road direction and denial. Each one lists its sources in the app.
3. **Lookahead by simulation.** For every legal choice, the app plays out the rest of the snake draft 40 times. Opponents vary like real players: 40% play like the full model, 40% like a regular player (pips and variety) and 20% like a beginner (pips only). Your final position is then scored on the tenets and averaged across simulations.
4. **Roads are races.** The road score estimates how soon you could build at the target spot from your production, starting hand and trade rate, compares that with each rival's position and roads, and discounts targets that usually get taken first.
5. **Fair comparisons.** Every choice is simulated with the same random draws, and the top 6 spots (or top 8 pairs) are re-scored with 200 simulations (80 for pairs), so near-ties are settled on the spots and not on luck. When the gap is too small to call, the score card says it is effectively a tie.
6. **Deterministic.** The same board and seat always produce the same verdict, which makes the model testable.

A round simulates roughly 2,000 setups and takes 2 to 3 seconds, run in a background worker so the page stays responsive.

### Calibration

I tested the model against openings from strong players on real boards, and against an audit of hundreds of generated scenarios. That work produced most of the model's current shape:

- the mixed-skill opponents (the first version assumed every opponent copied the model)
- production-scaled variety (a low-pip spot was being rewarded just for touching many resources)
- the road-race model
- a consistent forecast that never shows the same spot taken twice
- the extra simulations for close calls

On the pro boards I checked, the model's picks closely match what the players actually chose.

---

## Mom: Recipe Box

A rebuild of my mom's earlier recipe app. The first version didn't stick because adding recipes was too much work, so this one is built around effortless capture and around reasons to open it every day. Everything uses large, readable text and big tap targets, since it's often used with messy hands.

### Getting recipes in

- **From a link.** Paste the address of any recipe site and the box reads the whole recipe through a small Cloudflare Worker (the "link reader"). The Worker fetches the page and pulls out the schema.org recipe data. When a site leaves out its ingredient sections ("For the dough", "For the filling"), it recovers them from the page itself: it understands two common recipe plugins and falls back to matching ingredient lines against the page text. An iPhone Shortcut can send a recipe page straight from Safari's Share menu.
- **From photos or screenshots.** Photos go to the same Worker, which reads them with Cloudflare's free vision models and falls back through three models if one fails. Without the Worker, it reads the text on the phone with Tesseract.js.
- **From pasted or typed text,** for family recipes that only exist on a card or in someone's head.
- **Tidy up.** A cleanup pass fixes what websites leave behind: lines broken mid-sentence, doubled brackets, stray footnote marks, measurements that wrap badly ("3-inch"), clutter and duplicates. Ingredient section headings are kept, and steps are split where a recipe runs several sections together.
- **Review before saving,** and an import that brings over everything from the old app's backup file.

### Using them

- **Kitchen page:** a greeting, a daily illustrated scene, and tonight's dinner idea, favoring her best-rated recipes and the ones she hasn't made in a while.
- **What can I make?:** she lists what's in the fridge and the box ranks recipes by how much she already has (basics like salt, oil and flour are assumed), then adds the missing items to the list in one tap.
- **Shopping list** with two views. *By meal* keeps each recipe's ingredients under its name; *Combined* adds everything up across meals (½ lb pork plus 1 lb pork becomes 1½ lb), notes which meals each line is for, and checking a combined line checks off every item behind it. Each recipe group has a Remove button to take the whole dish off the list at once.
- **Photos:** recipes saved from a website show the site's own photo (the link reader backfills any that are missing). A recipe with no photo gets a drawn place setting with an empty plate on gingham, in one of 50 tablecloth colours picked from its name. She can upload her own photo for any recipe, or switch back to the website's. The box starts empty so it's hers from the first recipe.
- **Cook mode:** one large step at a time, with that step's ingredients alongside, the screen kept awake, and a timer button whenever a step mentions a time.
- **Meal planner:** plan meals on any day of the week, or let the box fill empty days from her favorites (never the same recipe twice in one week; with fewer recipes than days, the rest stay open). One tap sends the week to the shopping list, each meal as its own group, with the Combined view adding matching ingredients together. Tonight's planned meal shows on the Kitchen page.
- **Serving scaling** with tidy fractions, and a **unit converter**: tap any amount to switch between cups and grams (using typical weights for flour, sugar, butter and the like), ounces and grams, and °F and °C in the steps.
- **Ratings and history:** 1 to 10 ratings with notes, "I made this" history, search, tags and sorting.
- **Backups** to a single small file, with a gentle reminder now and then.

### The look, and a few things just for her

- **A kitchen backsplash header:** blue-and-white checkerboard tile above a wooden shelf of recipe books in her favorite blues, purples and greens, with trailing ivy, flower pots, and our grey tabby, Garchomp, asleep on a stack of books. All of it is drawn in code.
- **A shelf that follows the seasons:** Christmas lights and poinsettias in winter, Easter eggs with lilies and daffodils in spring, sunflowers and lemonade in summer, pumpkins and mums in fall. She can also pin a favorite season in settings.
- **Nineteen illustrated scenes** of the two of us cooking together, picked to suit the season and holidays. One appears on the Kitchen page each day; she can swipe through them, and the one she last looked at stays.
- **Find Garchomp:** he's hiding in every scene. Tapping him counts the find, and a photo album shows every scene with a paw stamp where she's found him.
- **A cartoon Garchomp** that now and then wanders along the empty margins on a computer, and gets a heart if you click him.

### The link reader

The Worker is about 500 lines of JavaScript on Cloudflare's free tier, with no storage. It has three routes: one for recipe links, one for recipe photos, and one that sends a Catan board photo to Claude for Dad's trainer. The app sends the whole photo plus four overlapping zoomed quarters, and Claude reports the tiles, numbers and harbors along with where each harbor token sits in the picture. The app then lines the harbors up with the standard frame slots (when the reading is close to them), cuts a close-up of each harbor from the original photo, and asks Claude a second, narrower question: which icon is on each one. If those answers double up one resource and miss another, the unsure one gets the missing resource. Claude reports the board through a structured tool (using an Anthropic API key stored as a Worker secret, a few cents per photo). A small test suite covers recipe-plugin groups, groups recovered from page text, and photo reading.

---

## Sister: Odie Studio

A meme and GIF maker starring Odie (my sister's dog).

- **Studio:** 19 built-in photos of Odie, or her own. There are fourteen layouts, from classic top-and-bottom text and a wanted poster to a breaking-news screen, trading card, movie poster, social post and holiday card. She can drag and pinch text and stickers, add photo filters, and use caption ideas written in Odie's voice.
- **Quick looks:** 16 one-tap presets that set the layout, filter, motion, stickers and words together ("Deal with it", "Sad boi", "Blockbuster" and more), plus a Plain look that clears them all and keeps the photo.
- **GIFs:** looping effects rendered frame by frame and encoded on the phone with a small GIF encoder (gifenc), then saved straight to Photos or shared to Messages.
- **An animated cartoon Odie,** drawn to look like him, who blinks, wags, watches your finger, barks when tapped and naps at night.
- **An Arcade of three games that all earn bones:**
  - **Zoomies:** an endless runner past hydrants, gnomes, bathtubs, pigeons and the dreaded vacuum (which charges a little slower on phones), collecting bones and golden pupcakes.
  - **Find Odie:** in the spirit of Wii Play's Find Mii. Odie hides in a crowd of look-alikes while the crowd stands still, wanders, parades, swirls, bounces or goes dark with only a flashlight. Round 1 uses her own dressed-up Odie; every round after gives him a fresh coat and outfit, shown large in a bar above the crowd, and the real one lands in a random spot. Look-alikes always differ by something easy to see (a clearly different coat, or a different hat, sweater, scarf or wings), never by a tiny accessory alone. Every pattern keeps a gap between dogs (grids, evenly spaced parade rows, rings spaced by the sprite's diagonal, and collision handling for wanderers), so nobody is ever hidden behind anyone else.
    - *On phones* the crowd is smaller and never drops below a comfortable dog size (it thins out rather than shrinking), every fourth round is a small crowd of big dogs for variety, and in lights-out rounds the flashlight shines just above the finger: drag to look, lift, then tap.
    - *Scoring:* the clock starts at 25 seconds, with +3 per find and −3 per wrong tap. Each find pays about 7 bones, plus 23 for reaching twelve, so it keeps pace with Zoomies.
  - **Odie Says:** a memory game where Odie sits (with a slide-whistle drop), woofs (speech bubble and a short woof clip generated offline with a small Python formant synthesizer), spins and shakes a paw, each with its own animation and sound, while the buttons stay dark. Every round is a brand-new routine one trick longer (3, 4, 5…), and each cleared routine pays about 4.6 bones per trick, plus 23 for clearing seven. The four trick sounds were rendered offline and level-matched (A-weighted, phone-speaker filtered) so none is much louder than the others.
- **The Treat Shop:** bones from any game buy more than 25 outfits across head, face, neck, body and back slots, plus one very expensive grand prize. Outfits show up in the games, and each one unlocks a matching sticker.
- **A festive background** full of small Odies doing Odie things: shaking his lamb toy in a Santa hat, chasing a ball, begging, napping, sledding and popping out of a present. They're placed to stay clear of the scenery and the text.
- **A gallery** of everything she makes.

---

## Brother: Motivational Mantras

A quote app in a neon cyberpunk style, inspired by his favorite anime, with glitch titles, glowing borders and a Night City feel.

- **480 quotes across 12 moods** (hope, the daily grind, perseverance, courage, dark days, calm, friendship, ambition, romance, strategy, rebellion and making time count). Each mood has 20 history quotes and 20 anime quotes, with a History, Anime or Both switch.
- **Verified sources.** History quotes come from generals, strategists, philosophers, poets and inventors, using public-domain translations where possible. Anime quotes lean toward the shows he loves. Each quote's wording and attribution was checked, anything unverifiable was left out, and famous lines with uncertain origins carry a short note. Every real person and every series links to Wikipedia.
- **A quote of the day** with a daily streak, plus Surprise Me.
- **A quiz** with three modes (History or Anime?, Who Said It? and Name That Mood). Quotes are shown in a neutral frame so the mood's color doesn't give the answer away.
- **Echoes,** which pair a historical quote with an anime quote saying the same thing.
- **Training Arc:** he builds his own challenge. He picks the mood the quotes come from, a length (7, 14, 30 or any number from 3 to 90 days), writes his own missions (one to repeat or several to rotate, with tap-to-add ideas per mood), and can name the arc. He sets how many missions to take on each day (1 to 5) and whether they come in his order or shuffled, and any day's mission can be swapped (↻) for a different one. Each day brings one quote and that day's missions to tick off, with a check-in, a one-line note, mid-arc mission editing, and an anime-style end card when the arc is done.
- **Quote Battles:** two quotes side by side. He taps the one that hits harder, and an Elo-style rating builds his personal top 10. A selector switches between History, Anime and Both, and each mode keeps its own ratings and leaderboard.
- **Housekeeping:** completed arcs can be cleared from the ARC tab, and About has two resets: one for progress only, and one that erases everything and returns the app to how it was on day one.
- **A journal,** a collection tracker per mood, and milestone badges.
- **Share images and lock screen wallpapers** from any quote, with long quotes resized to fit.
- **His own quotes,** added one at a time or pasted in bulk.
- **AI-generated artwork** for every mood on both the history and anime side, with a full-screen gallery.
- **Drifting columns of quotes** down both sides on wider screens, drawn from all 480 with no repeats.

---

## What's in this repo

- `index.html`: the landing page, with a card for each gift.
- One folder per gift. Each folder is a complete, self-contained app: open its `index.html` and it runs on its own.
- The Recipe Box folder also holds its scene illustrations in two sizes, which the app caches for offline use.

Everything is saved on the device that uses it. Nothing is uploaded or shared unless the person chooses to share it.

## Credits

- Built with Claude (Anthropic). Illustrations generated with an AI image model from my own art direction.
- Libraries: Tesseract.js for on-device text reading in the Recipe Box, and gifenc for GIF encoding in Odie Studio. The handwriting font is Caveat (Open Font License).
- Catan is a trademark of Catan GmbH. The trainer is a personal practice tool, not an official product.
- Recipes read from websites belong to their authors, and the Recipe Box keeps a link back to each one.
