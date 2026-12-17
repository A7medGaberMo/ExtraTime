# Fifth Game Concept: Era Clash

**Status:** brainstorm and prototype brief, not a production specification  
**Date researched:** 17 December 2026  
**Working name:** Era Clash (name needs clearance and player testing)  
**Recommendation:** prototype the shared-timeline duel; do not claim that a football timeline game is new.

## Decision in one minute

The plain idea “put football events in chronological order” is not new. Search found several football timeline games and quizzes, including Goalstoria, Football IQ Timeline, Kickabout Timeline, TimeLineup, and timeline challenges from FourFourTwo. So the first suggestion was a valid game shape, but it was not an original market concept.

There may still be room for an ExtraTime version if its main experience is a **head-to-head shared board**: both players build one timeline, take turns choosing where a moment belongs, and can use a limited **VAR review** to challenge a placement before the timeline grows. The social choice—place, accept, or challenge—would be the main hook, rather than a solo sorting puzzle. That combination is a design hypothesis, not a verified claim of uniqueness.

Recommendation: run a short paper/playable prototype with football fans before adding a fifth production mode. If players mainly say “this is Rank again,” or do not enjoy the challenge moments, stop or change the concept.

## What ExtraTime already covers

ExtraTime currently has three live modes:

- **Snipe:** sealed bids to draft players.
- **Rank:** order five answers by a statistic.
- **Bank:** answer questions and choose when to bank a streak.

Era Clash should therefore avoid becoming just another multiple-choice quiz, another five-item ranking exercise, or another squad builder. Its candidate distinction is a persistent shared chronology with player interaction and evidence-based challenges. There is still a meaningful overlap with Rank because both reward ordering knowledge; the prototype must test whether the shared board changes the feel enough.

## Brainstorm: directions considered

| Candidate | Core loop | Strength | Main concern | Decision |
|---|---|---|---|---|
| **Era Clash** | Players add football moments to one growing timeline and can challenge a placement | Easy to explain, visual, naturally supports historical reveals and banter | Timeline play already exists; overlaps with Rank; dates and content need careful curation | Prototype this version, with no novelty claim |
| **Linkup** | Connect players or clubs through shared teams, national teams, or careers | Great football-network “aha” moments | Many similar chain/link games already exist; answer coverage and ambiguous links are hard | Do not select without a more distinct mechanic |
| **Matchday Mystery** | Reveal clues about a historical match and identify it before the other player | Strong reveal and media potential | Drifts toward ordinary trivia; needs dependable image/video rights and a large clue bank | Possible event/seasonal mode, not the fifth core game |

Web research found existing player-link games such as Footballinks, Six Degrees of Football, Common, Pass Chain, Futbol11 Link, and others. Linkup is therefore not an obviously open space either. The search is a discovery sample, not proof that every competitor has been found.

## Proposed game: Era Clash

### One-line pitch

**Build football history together: place a moment on the timeline, read your rival, and spend a VAR review when you think they got the order wrong.**

### Design goals

1. A new player understands the basic action in under 20 seconds.
2. One match takes about 3–5 minutes.
3. Each round has a visible decision, a reveal, and a short “did you know?” fact.
4. Every scored event has a defensible date and a source in the content record.
5. Players can compete without needing to type footballer names or know obscure statistics.
6. English and Arabic clues communicate the same event and accept equivalent naming conventions.

### Match setup

- **Players:** 1 for solo; 2 for private or public PvP in the first release.
- **Rounds:** 7 event placements, with 2–3 starting anchor events already on the board.
- **Starting board:** three well-separated, familiar football events, chosen so each answer has a single unambiguous chronological slot.
- **Turn order:** random first player; alternate turns.
- **Turn timer:** optional 25 seconds in PvP; no timer in relaxed solo. The timer starts only after the clue is fully visible.
- **Event selection:** active player draws one event from a small hand of two and chooses which one to place. This adds a small tactical choice without turning the mode into a card-collection game.

### Turn flow

1. Show the event card with a concise clue, category badge, and optional permitted hint. Hide its year/date.
2. Active player inserts the card between two adjacent timeline cards, or at either end.
3. Opponent chooses **Accept** or spends one of their limited **VAR reviews** to challenge.
4. Reveal the canonical date, correct position, a short explanation, and the cited source.
5. Award points and add the card to the shared timeline in the correct canonical position. The visible board is corrected after every reveal, even after a wrong placement.
6. Pass the turn and refill the two-card hand.

An “Accept” response can itself be strategic: the opponent may conserve VAR for a more valuable-looking placement. A VAR challenge is not a subjective vote; the event record’s verified date resolves it.

### Rules and scoring (prototype values)

- **Correct placement, accepted:** active player +2; accepting opponent +1 for a correct read.
- **Wrong placement, accepted:** active player +0; accepting opponent +2 for correctly reading the mistake.
- **Correct placement, challenged:** active player +2; challenger spends one VAR review and gets +0.
- **Wrong placement, successfully challenged:** active player +0; challenger spends one VAR review and gets +2.
- **Wrong challenge:** challenger spends one VAR review; active player gets +2.
- **VAR reviews:** each player starts with 2 for the match. No extra review is earned in the MVP.
- **Tiebreak:** most successful challenges, then most correct placements, then shared draw. Avoid sudden death until tested.

Treat these values as a starting point for playtesting. If a player who is wrong gains too much from provoking a challenge, or a challenger’s decision is too obvious, tune or remove the challenge system.

### End of match

After the seventh placement, reveal the completed timeline, scores, challenge record, and one concise historical fact per event. Offer rematch and a shareable result summary using existing ExtraTime room/rematch patterns where practical.

## Solo mode

**Purpose:** teach the mechanic and provide a low-pressure repeatable challenge.

### Flow

1. Choose **Practice** or **Daily Era**.
2. Start with three dated anchors and receive seven event cards, two at a time.
3. Place one card per turn. In Practice, the player can use a hint and has no timer. In Daily Era, use a 60-second total clock and no hints after the first placement.
4. Reveal the exact date and move the event into its true location.
5. Score +2 for a correct placement; no negative score for a miss in the first prototype.
6. Show final score, accuracy, longest streak, and the answer timeline.

Use a fixed daily seed so everyone receives the same puzzle. Keep solo personal bests separate from PvP rating. Avoid reusing a player’s recent events where the existing guest question-history pattern can support it.

## PvP modes

### Private duel

- Reuse the established create-room / room-code / join-room pattern.
- Both players see the same timeline and event pool.
- Alternate placements; the non-active player accepts or challenges.
- Use a server-authoritative turn deadline and record placement, response, timing, and score in the match ledger.
- Reconnect should restore the current board and active turn.

### Public duel

- Match two ready players under the existing public matchmaking model.
- Use a short ready check and clear disconnect/timeout handling.
- Do not add rating in the first prototype. If the mode proves fun, use a provisional rating and avoid rating players based on a tiny number of games.

### PvP edge cases to define before implementation

- A player times out before placement: count as a pass and give the opponent a brief turn, or forfeit after a second timeout.
- The challenger disconnects during the challenge window: default to accept only if the server has not recorded a challenge; otherwise resolve the recorded challenge.
- Two events share the same calendar date: either treat them as one grouped event card or require an ordering field only where a reliable timestamp exists. Never pretend a date-only source proves which came first.
- A date is uncertain or sources disagree: do not publish the event until editorial review resolves it; do not make players adjudicate historical-source disputes.
- Duplicate event: reject at seed validation using a stable event fingerprint and source reference.

## Content and question seeding

### Content unit

This is better modeled as a curated **event card** than as a conventional MCQ question. Store at least:

```ts
type EraEvent = {
  eventKey: string;                 // stable unique key
  clue: { en: string; ar: string };
  revealTitle: { en: string; ar: string };
  explanation: { en: string; ar: string };
  eventDate: string;                 // ISO date where known
  datePrecision: 'day' | 'month' | 'year';
  category: string;                  // world_cup, continental, club, player, rules, etc.
  difficulty: 'easy' | 'medium' | 'hard';
  regionTags: string[];              // global, Africa, MENA, Europe, etc.
  sourceUrl: string;
  secondarySourceUrl?: string;
  sourceCheckedAt: string;
  editorialStatus: 'draft' | 'reviewed' | 'published' | 'retired';
  dateNotes?: string;               // internal caveat; do not expose as answer ambiguity
};
```

Treat the schema above as a content brief, not a migration instruction. In production, decide whether to make a new Convex table or use an existing content-bank pattern after implementation design.

### Editorial workflow

1. **Choose a balanced slice:** begin with famous international tournaments and continental finals, then add clubs, players, women’s football, African and Asian competitions, and football-rule milestones.
2. **Draft the event:** write the clue so it does not accidentally reveal the year or date. Avoid excessive proper nouns in the clue if those names give away the answer.
3. **Verify the date:** use a primary competition/archive source where available (FIFA for FIFA tournaments; UEFA for UEFA competitions). Record the exact source URL and the date checked. For high-salience events or dates that commonly conflict, verify with a second credible source.
4. **Set precision honestly:** use day precision only when the day is verified; otherwise store month/year or year. In the first PvP MVP, publish only day-precision events to keep all placements deterministic.
5. **Localize and review:** write English and Arabic naturally, then have a fluent reviewer verify Arabic football naming, competition names, dates, transliteration, and clue equivalence. Do not rely on machine translation alone.
6. **Tag difficulty and coverage:** record era, competition, gender, region, category, and difficulty. Audit the bank so it is not dominated by recent European men’s club football.
7. **Run checks before import:** unique event keys; valid ISO dates; both locales non-empty; source URL present; reviewed status required; no duplicate date/title collisions; clue must not contain its own answer date; all cards must have deterministic placement semantics.
8. **Publish in batches:** start with 100–150 reviewed events for a closed playtest. Expand only after playtests show repeat variety and acceptable duplicate rates.
9. **Retire or correct:** preserve an editorial history when correcting an event; retire cards when a source becomes unavailable or a factual issue is found.

### Recommended seed sources and their limits

- **FIFA Data Centre / FIFA archive:** useful starting points for international match records and World Cup material. FIFA explicitly says coverage varies and the international archive is for historical/illustrative purposes, and may change. Verify each game card rather than assuming the archive is complete.
- **FIFA tournament history pages:** useful for tournament winners and notable match narratives. Check the event date against the specific tournament/official match record before publishing.
- **UEFA competition history and statistics handbooks:** useful for European competition finals, results, line-ups, and award history. They are strong editorial references for UEFA events, not a universal source for all football.
- **StatsBomb Open Data:** useful for research/analysis on the selected competitions and seasons it provides, including match, lineup, and event files. The repository describes it as data shared for research and genuine interest, and asks for attribution when publishing derived work. Review its current terms before using data in a commercial game; it is not a broad license for arbitrary production use.
- **Football-Data.co.uk:** not recommended as a production seed source without further permission review. Its current fair-use statement limits intended use to private/personal betting or academic research and restricts automated retrieval.

Do not bulk-scrape quiz competitors or copy their wording. Publicly viewable does not mean cleared for republication. Prefer manually curated facts with stored provenance; get legal review if licensing or commercial reuse is uncertain.

### Illustrative event-card examples

These are seed-format examples, not a ready-to-import question bank. Verify the Arabic copy and exact metadata during editorial review.

| Key | Clue idea | Reveal | Date/source |
|---|---|---|---|
| `wc_1994_final` | “The first men’s World Cup final decided by a penalty shoot-out.” | Brazil beat Italy on penalties after a goalless final. | 1994-07-17; FIFA World Cup champions 1930–1978 / 1982–2026 history pages establish tournament context; use the match archive to verify the exact day. |
| `ucl_2005_final` | “Liverpool overturned a three-goal half-time deficit in this European final.” | Liverpool beat AC Milan on penalties in Istanbul. | 2005-05-25; UEFA final history / statistics handbook. |

Avoid including event-specific source claims in player-facing text unless the source is stable and the rights to the text are clear; the game should paraphrase, not copy editorial prose.

## UX, accessibility, and localization

- Make the growing timeline readable on a phone; allow horizontal scrolling or a compact vertical timeline without requiring precision drag-and-drop.
- Support tap-to-select an insertion gap, plus keyboard controls and clear focus states.
- Use text labels and icons as well as color for correct, incorrect, accepted, and challenged states.
- Respect reduced-motion preferences; the reveal should not depend on animation.
- Keep dates and numbers legible in Arabic RTL; render the chronology in a clear, consistent direction and test mixed Arabic/Latin team names.
- Provide screen-reader announcements for “card selected,” insertion slot, challenge response, answer reveal, and score change.
- Do not use player or competition logos without checking image rights. Text-only cards are sufficient for MVP.

## Main strengths, weaknesses, and risks

### Strengths

- The basic action is easy to explain and visually understandable.
- Exact reveals can teach a small piece of football history every turn.
- A shared board creates conversation and opponent-reading in a way a solo daily puzzle does not.
- Event cards can be expanded by competition, era, region, women’s football, and special packs.
- Curated exact-date records are explainable and auditable when each card stores provenance.

### Weaknesses and risks

- **Not a new category:** football timeline products already exist; positioning must come from the duel format and execution.
- **Overlap with Rank:** ordering remains central. If players describe it as Rank with dates, it is not earning a home-screen slot.
- **Content cost:** dated events require bilingual writing, sourcing, and editorial updates; low-quality or unbalanced content will quickly damage trust.
- **Knowledge gap:** newer/casual fans may feel excluded if cards skew old or obscure. Difficulty and regional coverage need active measurement.
- **Challenge system can slow the match:** two VAR decisions per player may add negotiation rather than excitement. Test with and without it.
- **Date precision matters:** season-level, announcement, match, and award dates are different facts. The event definition must state which date is being ordered.
- **Source rights and stability:** archives may be incomplete or change; copied wording and unlicensed data may create rights problems.
- **Replay variety:** a small pool makes rematches repetitive. Measure repeat exposure and maintain enough verified events before public launch.

## Prototype plan and success criteria

### Paper test (before coding)

- Prepare 20 verified event cards across multiple eras and regions, 3 anchors, and simple printed VAR tokens.
- Play 5–8 short matches with football fans of different knowledge levels.
- Record match length, placements, successful/failed challenges, disputes, requests for another match, and whether anyone confuses it with Rank.

### Green signals to continue

- Most participants understand placement and challenge without a second explanation.
- Typical match finishes inside 5 minutes.
- Players can explain the unique fun as reading/challenging the opponent on a shared board, not merely “I know dates.”
- Most players ask for a rematch or voluntarily continue after the first match.
- Casual fans get some correct placements and enjoy the reveal instead of feeling locked out.

### Stop or redesign signals

- Players find the mechanic indistinguishable from Rank or a familiar timeline puzzle.
- Challenges rarely occur, feel automatic, or create arguments.
- The turn structure feels slow, or players lose interest before the timeline fills.
- The card pool is hard to source or localize at the quality and breadth the product needs.

These are qualitative prototype gates, not claims about market performance. If the paper test is positive, build the smallest web vertical slice: solo practice plus private 1v1 with a small reviewed deck. Add public matchmaking only after the turn, reconnect, timeout, and rematch loop feels solid.

## Fit with the current repository

This document is a product/design proposal only. No code, data, or game registration has been changed.

If approved after the prototype, likely integration points include:

- Add a game id and translations through the shared game registry and English/Arabic dictionaries.
- Add an event-card table and a dedicated authoritative game-state flow in Convex; do not reuse Rank’s score schema without checking semantics.
- Reuse guest profiles, room codes, rematch patterns, and shared UI components where the current mode supports them.
- Add a seed/import pipeline that validates provenance and localization before publishing cards. Keep destructive maintenance and imports internal/admin-protected.
- Ensure participants only receive the hidden date after placement resolution; keep answer/source payloads minimal during active turns.

## Research links

Search performed 17 December 2026. The links below support the market scan and candidate content-source assessment; they do not establish a complete competitor inventory or data license for ExtraTime.

### Existing timeline-format examples

- [Goalstoria: Football Timeline on the App Store](https://apps.apple.com/us/app/goalstoria-football-timeline/id6831236732) — football history cards, including finals, transfers, and records, placed chronologically.
- [Football IQ: Timeline](https://www.football-iq.app/play/timeline/about) — six football events ordered chronologically, with retries.
- [Kickabout: Timeline](https://www.kickabout.games/timeline) — football moments placed in date order.
- [TimeLineup](https://www.foulcall.app/timelineup) — football-history ordering puzzle using transfers, trophies, debuts, and matches.
- [FourFourTwo chronological challenge example](https://www.fourfourtwo.com/quiz/quickfire-quiz-27) — asks players to sort football career moves and milestones chronologically.

### Existing connection-game examples

- [Footballinks](https://footballinks.fun/) — teammate chains with solo and PvP modes.
- [Six Degrees of Football](https://dailyxi.app/six-degrees/) — connect footballers through teammates.
- [Common](https://www.commonfootball.com/en/) — connect clubs/countries through footballers.
- [Pass Chain](https://quizball.io/en/football-games/pass-chain) — connect two players through shared clubs/managers/teammates.

### Source guidance

- [FIFA Data Centre](https://inside.fifa.com/data-centre/teams) — international match archive; FIFA notes variable completeness and historical/illustrative purpose.
- [FIFA World Cup champions: 1930–1978](https://www.fifa.com/en/tournaments/mens/worldcup/articles/world-cup-champions-1930-1978-uruguay-italy-germany-brazil-england-argentina) — tournament history reference.
- [FIFA World Cup champions: 1982–2026](https://www.fifa.com/en/tournaments/mens/worldcup/articles/world-cup-champions-1982-2026-italy-argentina-germany-brazil-france-spain) — tournament history reference.
- [UEFA Champions League history](https://www.uefa.com/uefachampionsleague/history/) — official competition history material.
- [UEFA statistics handbook page](https://www.uefa.com/uefachampionsleague/news/0250-0c510b78cad4-aad7eb1c3ecb-1000--uefa-champions-league-statistics-handbook/) — finals, scores, line-ups, captains, and coaches.
- [StatsBomb Open Data repository and terms](https://github.com/hudl/open-data) — selected research/analysis datasets with attribution conditions; review current terms before production use.
- [Football-Data.co.uk fair data usage](https://football-data.co.uk/contact.php) — states private/personal betting or academic research as the intended use and sets limits on automated retrieval.
