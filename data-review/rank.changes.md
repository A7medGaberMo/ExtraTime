# Rank Questions — Phase 1 Clean Changelog

- **Source files (untouched):** `data/rank/**/*.json` (8 files imported by `data/rank/index.ts`)
- **Cleaned output:** `data-review/rank.cleaned.json`

## Summary
- **Original questions:** 280
- **Removed exact & near-duplicates:** 75
- **Cleaned questions:** 205
- **Field-level language/grammar/consistency edits:** 428 (across 133 questions)
- **Flagged for Phase 2 verification / ambiguity / time-sensitivity:** 31

### Category Distribution (After Cleaning)
| Category | Count |
|---|---:|
| `clubs` | 29 |
| `competitions` | 39 |
| `players` | 89 |
| `seasons` | 37 |
| `transfers` | 11 |

## 1. Removed Exact & Near-Duplicate Questions
| Removed ID | Kept Pair ID | Removed Title (EN) | Reason |
|---|---|---|---|
| rank-0003 | rank-0021 | Rank these 5 clubs by most consecutive domestic league titles won | Exact duplicate ranking (same 5 clubs & metric: consecutive top-5 league titles); keep [rank-0021] with year spans. |
| rank-0005 | rank-0176 | Rank these 5 clubs by UEFA Super Cup titles won | Exact duplicate ranking (UEFA Super Cup titles won, same 5 clubs); keep [rank-0176] in clubs file. |
| rank-0008 | rank-0177 | Rank these 5 English clubs by FA Cup trophies won | Near-duplicate ranking (FA Cup titles won, 4/5 identical clubs); keep [rank-0177] in clubs file. |
| rank-0009 | rank-0179 | Rank these 5 Spanish clubs by Copa del Rey trophies won | Exact duplicate ranking (Copa del Rey titles won, same 5 clubs); keep [rank-0179] in clubs file. |
| rank-0011 | rank-0178 | Rank these 5 Italian clubs by Serie A titles (Scudetti) won | Near-duplicate ranking (Serie A Scudetti won, top 4 identical); keep [rank-0178] in clubs file (Torino 7 > Roma 3). |
| rank-0014 | rank-0176 | Rank these 5 clubs by UEFA Super Cup titles won (Group B) | Exact duplicate ranking (UEFA Super Cup titles won, Group B label); keep [rank-0176]. |
| rank-0017 | rank-0179 | Rank these 5 Spanish clubs by Copa del Rey titles won | Exact duplicate ranking (Copa del Rey titles won, duplicate Arabic title); keep [rank-0179] in clubs file. |
| rank-0018 | rank-0177 | Rank these 5 English clubs by FA Cup titles won | Near-duplicate ranking (FA Cup titles won, 4/5 identical clubs); keep [rank-0177] in clubs file. |
| rank-0019 | rank-0176 | Rank these 5 European clubs by UEFA Super Cup titles won | Exact duplicate ranking (UEFA Super Cup titles won, same 5 clubs); keep [rank-0176]. |
| rank-0020 | rank-0006 | Rank these 5 clubs by official World Club titles won (Intercontinental Cup + FIFA Club World Cup) | Exact duplicate ranking (World Club titles: Intercontinental + Club World Cup); keep [rank-0006] with clearer year subtitle. |
| rank-0022 | rank-0171 | Rank these 5 European clubs by UEFA Champions League / European Cup finals reached | Exact duplicate ranking (UCL/European Cup finals reached, same 5 clubs); keep [rank-0171] in clubs file. |
| rank-0030 | rank-0192 | Rank these 5 international icons by career international goals scored | Near-duplicate ranking (all-time career international goals); keep [rank-0192] pinned to Aug 2026 FIFA 'A' matches. |
| rank-0034 | rank-0072 | Rank these 5 Ballon d'Or winners by youngest age when receiving their first award (youngest first) | Near-duplicate ranking (youngest Ballon d'Or winners); keep [rank-0072] with exact day counts for tie-breaking. |
| rank-0036 | rank-0085 | Rank these 5 legends by Ballon d'Or awards won | Near-duplicate ranking (Ballon d'Or awards won); keep [rank-0085] in legends file. |
| rank-0037 | rank-0081 | Rank these 5 players by Ballon d'Or top-3 podium finishes | Near-duplicate ranking (Ballon d'Or top-3 podium finishes); keep [rank-0081] in legends file. |
| rank-0039 | rank-0072 | Rank these 5 legends by their age when winning their first Ballon d'Or | Near-duplicate ranking (youngest Ballon d'Or winners); keep [rank-0072]. |
| rank-0042 | rank-0040 | Rank these 5 legends by total UEFA Champions League matches played | Exact duplicate ranking (UEFA Champions League appearances, same 5 players); keep [rank-0040]. |
| rank-0046 | rank-0077 | Rank these 5 prodigies by age when scoring their first UEFA Champions League goal (Youngest first) | Near-duplicate ranking (youngest UCL goalscorers); keep [rank-0077] with George Ilenikhena (17y 119d). |
| rank-0048 | rank-0072 | Rank these 5 icons by age when winning their first Ballon d'Or (youngest first) | Near-duplicate ranking (youngest Ballon d'Or winners); keep [rank-0072]. |
| rank-0052 | rank-0088 | Rank these 5 legends by official goals scored in El Clásico matches | Exact duplicate ranking (all-time El Clásico goals, same 5 players); keep [rank-0088] in legends file. |
| rank-0058 | rank-0150 | Rank these 5 legends by career direct free-kick goals scored | Near-duplicate ranking (career direct free-kick goals); keep [rank-0150] in playmakers file. |
| rank-0063 | rank-0091 | Rank these 5 legends by all-time Serie A goals scored | Exact duplicate ranking (all-time Serie A goals, same 5 players); keep [rank-0091] in legends file. |
| rank-0064 | rank-0093 | Rank these 5 legends by all-time German Bundesliga goals scored | Exact duplicate ranking (all-time Bundesliga goals, same 5 players); keep [rank-0093] in legends file. |
| rank-0065 | rank-0071 | Rank these 5 strikers by career official hat-tricks scored (21st century) | Exact duplicate ranking (21st-century career hat-tricks, same 5 players); keep [rank-0071]. |
| rank-0066 | rank-0093 | Rank these 5 legends by all-time Bundesliga goals scored | Exact duplicate ranking (all-time Bundesliga goals, same 5 players); keep [rank-0093]. |
| rank-0067 | rank-0031 | Rank these 5 strikers by all-time Premier League goals scored | Near-duplicate ranking (all-time Premier League goals: top 3 identical); keep [rank-0031] featuring active top-4 Mohamed Salah. |
| rank-0068 | rank-0150 | Rank these 5 legends by career direct free-kick goals scored (Group B) | Exact duplicate ranking (career direct free-kick goals, Group B label); keep [rank-0150]. |
| rank-0069 | rank-0088 | Rank these 5 legends by all-time El Clásico goals scored | Exact duplicate ranking (all-time El Clásico goals, same 5 players); keep [rank-0088]. |
| rank-0070 | rank-0032 | Rank these 5 legends by all-time La Liga goals scored | Near-duplicate ranking (all-time La Liga goals); keep [rank-0032] with true #4 Karim Benzema (238). |
| rank-0084 | rank-0229 | Rank these 5 legends by total FIFA World Cup goals scored | Exact duplicate metric (all-time FIFA World Cup goals); keep [rank-0229] updated through 2026 World Cup (Mbappé 22, Messi 21). |
| rank-0086 | rank-0192 | Rank these 5 stars by official international goals scored for their national teams | Near-duplicate ranking (all-time career international goals); keep [rank-0192]. |
| rank-0087 | rank-0076 | Rank these 5 superstars by total UEFA Champions League goals scored | Exact duplicate ranking (UEFA Champions League goals all-time, same 5 players); keep [rank-0076] updated through 2025–26. |
| rank-0090 | rank-0031 | Rank these 5 legends by all-time Premier League goals scored | Near-duplicate ranking (all-time Premier League goals, identical to rank-0067); keep [rank-0031]. |
| rank-0092 | rank-0032 | Rank these 5 icons by official career La Liga goals scored | Near-duplicate ranking (all-time La Liga goals, identical to rank-0070); keep [rank-0032]. |
| rank-0096 | rank-0072 | Rank these 5 Ballon d’Or winners by age when first winning the award (YOUNGEST first) | Near-duplicate ranking (youngest Ballon d'Or winners); keep [rank-0072]. |
| rank-0105 | rank-0109 | Rank these 5 players by total cumulative transfer fees generated in their career | Exact duplicate ranking (cumulative career transfer fees generated €); keep [rank-0109]. |
| rank-0107 | rank-0099 | Rank these 5 Premier League signings by transfer fee (€ Millions) | Near-duplicate ranking (Premier League signings by € fee, 4/5 identical); keep [rank-0099] (club-record per club) + [rank-0115] (£ fees). |
| rank-0108 | rank-0117 | Rank these 5 teenage signings (Under-20) by transfer fee (€ Millions) | Near-duplicate ranking (U20 teenage transfer fees €); keep [rank-0117] with exact €127.2M/€85.5M. |
| rank-0110 | rank-0101 | Rank these 5 goalkeepers by historic transfer fee (€ Millions) | Exact duplicate ranking (goalkeeper transfer fees €); keep [rank-0101] with exact decimals (€62.5M, €52.8M, €50.2M). |
| rank-0111 | rank-0102 | Rank these 5 defenders by historic transfer fee (€ Millions) | Near-duplicate ranking (defender transfer fees €); keep [rank-0102] with Lucas €80M and exact €85.5M/€84.6M. |
| rank-0114 | rank-0106 | Rank these 5 blockbuster transfers by transfer fee in Euros (€) | Near-duplicate ranking (blockbuster transfers €); keep [rank-0106] (true top 5 including Enzo €121M). |
| rank-0116 | rank-0106 | Rank these 5 blockbusters by initial transfer fee paid (€) | Near-duplicate ranking (blockbuster transfers €); keep [rank-0106]. |
| rank-0118 | rank-0101 | Rank these shot-stoppers by their record transfer fees paid | Near-duplicate ranking (goalkeeper transfer fees €); keep [rank-0101]. |
| rank-0123 | rank-0135 | Rank these 5 legendary goalkeepers by Premier League clean sheets kept | Near-duplicate ranking (Premier League all-time clean sheets); keep [rank-0135] with #5 Nigel Martyn (137). |
| rank-0128 | rank-0135 | Rank these 5 goalkeepers by all-time Premier League clean sheets | Exact duplicate ranking (Premier League all-time clean sheets, same 5 GKs); keep [rank-0135]. |
| rank-0131 | rank-0129 | Rank these 5 iconic goalkeepers by UEFA Champions League clean sheets kept | Exact duplicate ranking (UCL clean sheets, same 5 GKs); keep [rank-0129] with clean Arabic spelling. |
| rank-0132 | rank-0078 | Rank these 5 famous enforcers by career official red cards received | Overlapping duplicate ranking (career red cards); keep [rank-0078] featuring world-record holder Gerardo Bedoya (46). |
| rank-0133 | rank-0122 | Rank these 5 players by Champions League penalties scored | Near-duplicate ranking (UCL penalty goals, top 3 identical); keep [rank-0122]. |
| rank-0136 | rank-0127 | Rank these iconic goalkeepers by total career GOALS scored | Near-duplicate ranking (goalscoring goalkeepers); keep [rank-0127] with true #4 Johnny Vegas (45). |
| rank-0141 | rank-0143 | Rank these 5 playmakers by all-time FIFA World Cup assists provided | Exact duplicate ranking (all-time FIFA World Cup assists, same 5 players); keep [rank-0143]. |
| rank-0149 | rank-0146 | Rank these 5 playmakers by all-time Premier League assists provided | Exact duplicate ranking (all-time Premier League assists, same 5 players; rank-0149 has stale KDB 114); keep [rank-0146]. |
| rank-0170 | rank-0171 | Rank these 5 clubs by European Cup / Champions League finals reached | Exact duplicate ranking (UCL/European Cup finals reached, same 5 clubs); keep [rank-0171]. |
| rank-0172 | rank-0041 | Rank these 5 players by UEFA Champions League knockout stage goals scored | Exact duplicate ranking (UEFA Champions League knockout goals, same 5 players); keep [rank-0041]. |
| rank-0188 | rank-0190 | Rank these 5 World Cup Golden Boot winners by goals scored in a single tournament | Exact duplicate ranking (single World Cup goals scored, same 5 players); keep [rank-0190]. |
| rank-0191 | rank-0229 | Rank these 5 legends by all-time FIFA World Cup finals goals scored | Outdated duplicate ranking (labeled 1930–2026 but lists pre-2026 Klose 16..Pelé 12); keep [rank-0229]. |
| rank-0193 | rank-0205 | Rank these 5 African giants by Africa Cup of Nations (AFCON) titles won | Exact duplicate ranking (AFCON titles won, same 5 nations); keep [rank-0205]. |
| rank-0195 | rank-0231 | Rank these 5 South American nations by Copa América titles won | Exact duplicate ranking (Copa América titles won, same 5 nations); keep [rank-0231]. |
| rank-0196 | rank-0205 | Rank these 5 national teams by Africa Cup of Nations (AFCON) titles won | Exact duplicate ranking (AFCON titles won, same 5 nations); keep [rank-0205]. |
| rank-0198 | rank-0231 | Rank these 5 national teams by CONMEBOL Copa América titles won | Exact duplicate ranking (Copa América titles won, same 5 nations); keep [rank-0231]. |
| rank-0203 | rank-0194 | Rank these 5 national teams by UEFA European Championship titles won | Near-duplicate ranking (UEFA EURO titles won, 4/5 identical); keep [rank-0194]. |
| rank-0204 | rank-0231 | Rank these 5 South American national teams by CONMEBOL Copa América titles won | Exact duplicate ranking (Copa América titles won, same 5 nations); keep [rank-0231]. |
| rank-0206 | rank-0215 | Rank these 5 Asian national teams by AFC Asian Cup titles won | Near-duplicate ranking (AFC Asian Cup titles won); keep [rank-0215] including 2-time champion Qatar. |
| rank-0212 | rank-0230 | Rank these 5 legends by career FIFA World Cup matches played | Outdated duplicate ranking (World Cup matches played, pre-2026); keep [rank-0230] updated through 2026 World Cup (Messi 34, CR7 27). |
| rank-0223 | rank-0083 | Rank these 5 legends by official senior international caps earned | Near-duplicate ranking (official senior international caps); keep [rank-0083] including #3 Soh Chin Ann (195). |
| rank-0224 | rank-0230 | Rank these 5 legends by total FIFA World Cup finals matches played | Outdated duplicate ranking (World Cup matches played, pre-2026); keep [rank-0230]. |
| rank-0225 | rank-0230 | Rank these 5 legends by total FIFA World Cup matches played | Outdated duplicate ranking (labeled 1930–2026 but lists pre-2026 Messi 26); keep [rank-0230]. |
| rank-0232 | rank-0205 | Rank these 5 African nations by total AFCON titles won | Exact duplicate ranking (AFCON titles won, same 5 nations); keep [rank-0205]. |
| rank-0233 | rank-0047 | Rank these Premier League hat-tricks from FASTEST to slowest time taken | Near-duplicate ranking (fastest Premier League hat-tricks); keep [rank-0047] (Ian Wright's 9m00s duplicate checked against Marshall). |
| rank-0236 | rank-0214 | Rank these national teams by their all-time longest consecutive UNBEATEN match streak | Near-duplicate ranking (longest international unbeaten streak, top 4 identical); keep [rank-0214]. |
| rank-0238 | rank-0240 | Rank these 5 Premier League club-seasons by goals scored | Near-duplicate ranking (Premier League single-season team goals); keep [rank-0240] (true highest totals). |
| rank-0244 | rank-0240 | Rank these 5 club-seasons by total goals scored in a single Premier League campaign | Near-duplicate ranking (Premier League single-season team goals); keep [rank-0240]. |
| rank-0258 | rank-0278 | Rank these 5 seasons by assists provided in a single La Liga campaign | Near-duplicate ranking (single-season La Liga assists, top 4 identical); keep [rank-0278]. |
| rank-0270 | rank-0276 | Rank these 5 Golden Shoe winning campaigns by total official points scored | Equivalent duplicate ranking (Golden Shoe points = 2x goals for same 5 campaigns); keep [rank-0276]. |
| rank-0271 | rank-0276 | Rank these 5 Golden Shoe winning campaigns by domestic league goals | Exact duplicate ranking (European Golden Shoe league goals, same 5 campaigns); keep [rank-0276]. |
| rank-0274 | rank-0262 | Rank these 5 seasons of Erling Haaland by all-competition goals scored | Exact duplicate ranking (Erling Haaland single-season goals, same 5 seasons); keep [rank-0262] with club names. |

## 2. Field Changes Log
| ID | Field | Old Value | New Value | Reason |
|---|---|---|---|---|
| rank-0000 | `answers[0].stat.ar` | 1,246 هدف | 1,246 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0000 | `answers[1].stat.ar` | 1,084 هدف | 1,084 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0000 | `answers[2].stat.ar` | 1,072 هدف | 1,072 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0000 | `answers[3].stat.ar` | 1,066 هدف | 1,066 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0000 | `answers[4].stat.ar` | 1,064 هدف | 1,064 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0001 | `answers[2].stat.ar` | جائزتان رجل المباراة | جائزتا رجل المباراة | Arabic numeral / tanween / spelling normalization |
| rank-0002 | `answers[0].stat.ar` | 13 لقبًا أوروبيًا | 13 لقباً أوروبيًا | Arabic numeral / tanween / spelling normalization |
| rank-0010 | `answers[0].stat.ar` | 36 لقب | 36 لقباً | Arabic numeral / tanween / spelling normalization |
| rank-0010 | `answers[1].stat.ar` | 27 لقب | 27 لقباً | Arabic numeral / tanween / spelling normalization |
| rank-0010 | `answers[2].stat.ar` | 11 لقب | 11 لقباً | Arabic numeral / tanween / spelling normalization |
| rank-0012 | `answers[0].stat.ar` | 33 لقب | 33 لقباً | Arabic numeral / tanween / spelling normalization |
| rank-0016 | `answers[0].stat.ar` | 55 لقبًا | 55 لقباً | Arabic numeral / tanween / spelling normalization |
| rank-0016 | `answers[1].stat.ar` | 54 لقبًا | 54 لقباً | Arabic numeral / tanween / spelling normalization |
| rank-0016 | `answers[2].stat.ar` | 38 لقبًا | 38 لقباً | Arabic numeral / tanween / spelling normalization |
| rank-0016 | `answers[3].stat.ar` | 36 لقبًا | 36 لقباً | Arabic numeral / tanween / spelling normalization |
| rank-0016 | `answers[4].stat.ar` | 33 لقبًا | 33 لقباً | Arabic numeral / tanween / spelling normalization |
| rank-0021 | `answers[0].stat.ar` | 11 لقبًا متتاليًا | 11 لقباً متتاليًا | Arabic numeral / tanween / spelling normalization |
| rank-0023 | `answers[0].stat.ar` | 15 لقبًا | 15 لقباً | Arabic numeral / tanween / spelling normalization |
| rank-0024 | `answers[0].stat.ar` | 20 لقبًا | 20 لقباً | Arabic numeral / tanween / spelling normalization |
| rank-0025 | `answers[1].stat.ar` | 97 فوز | 97 فوزاً | Arabic numeral / tanween / spelling normalization |
| rank-0025 | `answers[2].stat.ar` | 96 فوز | 96 فوزاً | Arabic numeral / tanween / spelling normalization |
| rank-0025 | `answers[3].stat.ar` | 95 فوز | 95 فوزاً | Arabic numeral / tanween / spelling normalization |
| rank-0025 | `answers[4].stat.ar` | 92 فوز | 92 فوزاً | Arabic numeral / tanween / spelling normalization |
| rank-0026 | `answers[0].stat.ar` | 34 هدفًا | 34 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0026 | `answers[1].stat.ar` | 30 هدفًا | 30 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0026 | `answers[2].stat.ar` | 27 هدفًا | 27 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0026 | `answers[3].stat.ar` | 26 هدفًا | 26 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0026 | `answers[4].stat.ar` | 24 هدفًا | 24 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0029 | `answers[0].stat.ar` | 12 لقبًا | 12 لقباً | Arabic numeral / tanween / spelling normalization |
| rank-0031 | `title.ar` | رتّب أساطير البريميرليج الخمسة حسب إجمالي أهدافهم في الدوري الإنجليزي الممتاز | رتّب أساطير البريميرليغ الخمسة حسب إجمالي أهدافهم في الدوري الإنجليزي الممتاز | Arabic MSA grammar / spelling consistency |
| rank-0031 | `answers[0].name.ar` | ألان شيرر | آلان شيرر | Arabic name spelling consistency |
| rank-0031 | `answers[0].stat.ar` | 260 هدف | 260 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0031 | `answers[1].stat.ar` | 213 هدف | 213 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0031 | `answers[3].stat.ar` | 188 هدف | 188 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0031 | `answers[4].stat.ar` | 175 هدف | 175 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0032 | `answers[0].stat.ar` | 474 هدف | 474 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0032 | `answers[1].stat.ar` | 311 هدف | 311 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0032 | `answers[2].stat.ar` | 251 هدف | 251 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0032 | `answers[3].stat.ar` | 238 هدف | 238 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0032 | `answers[4].stat.ar` | 234 هدف | 234 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0038 | `title.ar` | رتّب الدول الخمسة حسب إجمالي كرات الكرة الذهبية التي فاز بها لاعبوها | رتّب الدول الخمس حسب إجمالي كرات الكرة الذهبية التي فاز بها لاعبوها | Arabic MSA grammar / spelling consistency |
| rank-0041 | `answers[0].stat.ar` | 67 هدف | 67 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0041 | `answers[1].stat.ar` | 49 هدف | 49 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0041 | `answers[2].stat.ar` | 34 هدف | 34 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0041 | `answers[3].stat.ar` | 32 هدف | 32 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0041 | `answers[4].stat.ar` | 26 هدف | 26 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0044 | `answers[0].stat.ar` | 80 هدفًا | 80 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0044 | `answers[1].stat.ar` | 73 هدفًا | 73 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0044 | `answers[2].stat.ar` | 63 هدفًا | 63 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0044 | `answers[3].stat.ar` | 56 هدفًا | 56 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0044 | `answers[4].stat.ar` | 53 هدفًا | 53 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0049 | `answers[0].stat.ar` | 40 عامًا و254 يومًا | 40 عاماً و254 يوماً | Arabic numeral / tanween / spelling normalization |
| rank-0049 | `answers[1].stat.ar` | 38 عامًا و59 يومًا | 38 عاماً و59 يوماً | Arabic numeral / tanween / spelling normalization |
| rank-0049 | `answers[2].stat.ar` | 37 عامًا و290 يومًا | 37 عاماً و290 يوماً | Arabic numeral / tanween / spelling normalization |
| rank-0049 | `answers[3].stat.ar` | 37 عامًا و86 يومًا | 37 عاماً و86 يوماً | Arabic numeral / tanween / spelling normalization |
| rank-0049 | `answers[4].stat.ar` | 37 عامًا و71 يومًا | 37 عاماً و71 يوماً | Arabic numeral / tanween / spelling normalization |
| rank-0050 | `title.ar` | رتّب اللاعبين الخمسة حسب عدد الأخطاء المرتكبة في تاريخ البريميرليج | رتّب اللاعبين الخمسة حسب عدد الأخطاء المرتكبة في تاريخ البريميرليغ | Arabic MSA grammar / spelling consistency |
| rank-0051 | `title.ar` | رتّب المدافعين الخمسة حسب عدد الأهداف العكسية المسجلة في مرماهم بالبريميرليج | رتّب المدافعين الخمسة حسب عدد الأهداف العكسية المسجلة في مرماهم بالبريميرليغ | Arabic MSA grammar / spelling consistency |
| rank-0053 | `answers[0].stat.ar` | 11 هدفًا | 11 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0054 | `answers[0].name.ar` | أندري شيفشينكو | أندريه شيفتشينكو | Arabic name spelling consistency |
| rank-0054 | `answers[0].stat.ar` | 14 هدفًا | 14 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0054 | `answers[1].stat.ar` | 13 هدفًا | 13 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0054 | `answers[2].stat.ar` | 11 هدفًا | 11 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0055 | `answers[0].stat.ar` | 14 هدفًا | 14 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0055 | `answers[2].name.ar` | روبير بيريز | روبير بيريس | Arabic name spelling consistency |
| rank-0057 | `answers[0].stat.ar` | 25 هدفًا | 25 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0057 | `answers[1].stat.ar` | 19 هدفًا | 19 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0059 | `answers[0].stat.ar` | 39 هدفًا | 39 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0059 | `answers[1].stat.ar` | 20 هدفًا | 20 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0059 | `answers[2].stat.ar` | 16 هدفًا | 16 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0059 | `answers[3].stat.ar` | 15 هدفًا | 15 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0059 | `answers[4].stat.ar` | 11 هدفًا | 11 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0061 | `answers[0].stat.ar` | 924 هدفًا | 924 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0061 | `answers[1].stat.ar` | 850 هدفًا | 850 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0061 | `answers[2].stat.ar` | 762 هدفًا | 762 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0061 | `answers[3].stat.ar` | 755 هدفًا | 755 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0061 | `answers[4].stat.ar` | 729 هدفًا | 729 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0072 | `answers[0].stat.ar` | 21 سنة و95 يومًا | 21 سنة و95 يوماً | Arabic numeral / tanween / spelling normalization |
| rank-0072 | `answers[2].stat.ar` | 22 سنة و160 يومًا | 22 سنة و160 يوماً | Arabic numeral / tanween / spelling normalization |
| rank-0072 | `answers[3].stat.ar` | 22 سنة و216 يومًا | 22 سنة و216 يوماً | Arabic numeral / tanween / spelling normalization |
| rank-0072 | `answers[4].stat.ar` | 23 سنة و55 يومًا | 23 سنة و55 يوماً | Arabic numeral / tanween / spelling normalization |
| rank-0073 | `title.ar` | رتّب نجوم البريميرليج الخمسة حسب عدد أهدافهم في تاريخ الدوري الإنجليزي الممتاز | رتّب نجوم البريميرليغ الخمسة حسب عدد أهدافهم في تاريخ الدوري الإنجليزي الممتاز | Arabic MSA grammar / spelling consistency |
| rank-0073 | `answers[0].stat.ar` | 120 هدفًا | 120 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0073 | `answers[1].stat.ar` | 111 هدفًا | 111 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0073 | `answers[2].stat.ar` | 85 هدفًا | 85 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0073 | `answers[3].stat.ar` | 82 هدفًا | 82 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0073 | `answers[4].stat.ar` | 68 هدفًا | 68 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0074 | `answers[0].stat.ar` | 54 هدفًا | 54 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0074 | `answers[1].stat.ar` | 44 هدفًا | 44 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0074 | `answers[2].stat.ar` | 41 هدفًا | 41 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0074 | `answers[3].stat.ar` | 37 هدفًا | 37 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0074 | `answers[4].stat.ar` | 27 هدفًا | 27 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0075 | `answers[0].stat.ar` | 32 هدفًا إقصائيًا | 32 هدفاً إقصائيًا | Arabic numeral / tanween / spelling normalization |
| rank-0075 | `answers[1].stat.ar` | 26 هدفًا إقصائيًا | 26 هدفاً إقصائيًا | Arabic numeral / tanween / spelling normalization |
| rank-0075 | `answers[2].stat.ar` | 20 هدفًا إقصائيًا | 20 هدفاً إقصائيًا | Arabic numeral / tanween / spelling normalization |
| rank-0075 | `answers[3].stat.ar` | 14 هدفًا إقصائيًا | 14 هدفاً إقصائيًا | Arabic numeral / tanween / spelling normalization |
| rank-0075 | `answers[4].stat.ar` | 11 هدفًا إقصائيًا | 11 هدفاً إقصائيًا | Arabic numeral / tanween / spelling normalization |
| rank-0076 | `answers[0].stat.ar` | 140 هدفًا | 140 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0076 | `answers[1].stat.ar` | 129 هدفًا | 129 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0076 | `answers[3].stat.ar` | 90 هدفًا | 90 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0076 | `answers[4].stat.ar` | 71 هدفًا | 71 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0077 | `answers[0].stat.ar` | 17 سنة و40 يومًا | 17 سنة و40 يوماً | Arabic numeral / tanween / spelling normalization |
| rank-0077 | `answers[1].stat.ar` | 17 سنة و68 يومًا | 17 سنة و68 يوماً | Arabic numeral / tanween / spelling normalization |
| rank-0077 | `answers[2].stat.ar` | 17 سنة و119 يومًا | 17 سنة و119 يوماً | Arabic numeral / tanween / spelling normalization |
| rank-0077 | `answers[3].stat.ar` | 17 سنة و149 يومًا | 17 سنة و149 يوماً | Arabic numeral / tanween / spelling normalization |
| rank-0077 | `answers[4].stat.ar` | 17 سنة و194 يومًا | 17 سنة و194 يوماً | Arabic numeral / tanween / spelling normalization |
| rank-0078 | `title.ar` | رتب هؤلاء اللاعبين المشاغبين حسب عدد البطاقات الحمراء في مسيرتهم | رتّب هؤلاء اللاعبين المشاغبين حسب عدد البطاقات الحمراء في مسيرتهم | Arabic MSA grammar / spelling consistency |
| rank-0079 | `title.ar` | رتب هؤلاء النجوم حسب عدد الأندية المختلفة التي مثلوها في دوري أبطال أوروبا | رتّب هؤلاء النجوم حسب عدد الأندية المختلفة التي مثلوها في دوري أبطال أوروبا | Arabic MSA grammar / spelling consistency |
| rank-0080 | `title.ar` | رتب هؤلاء النجوم الأفارقة حسب عدد الأهداف المسجلة في تاريخ الدوري الإنجليزي الممتاز | رتّب هؤلاء النجوم الأفارقة حسب عدد الأهداف المسجلة في تاريخ الدوري الإنجليزي الممتاز | Arabic MSA grammar / spelling consistency |
| rank-0080 | `subtitle.ar` | أساطير القارة السمراء الذين كتبوا التاريخ في البريميرليج | أساطير القارة السمراء الذين كتبوا التاريخ في البريميرليغ | Arabic MSA grammar / spelling consistency |
| rank-0089 | `title.ar` | رتب هؤلاء الأساطير حسب عدد الأهداف الرسمية المسجلة لنادٍ واحد في مسيرتهم | رتّب هؤلاء الأساطير حسب عدد الأهداف الرسمية المسجلة لنادٍ واحد في مسيرتهم | Arabic MSA grammar / spelling consistency |
| rank-0093 | `subtitle.ar` | الهدافون التاريخيون للدوري الألماني (بوندسليغا) | الهدافون التاريخيون للدوري الألماني (البوندسليغا) | Arabic MSA grammar / spelling consistency |
| rank-0094 | `answers[1].name.en` | Neymar Jr | Neymar Jr. | English name consistency |
| rank-0094 | `answers[1].name.ar` | نيمار جونيور | نيمار | Arabic name spelling consistency |
| rank-0098 | `answers[0].name.en` | Neymar Jr | Neymar Jr. | English name consistency |
| rank-0098 | `answers[0].name.ar` | نيمار جونيور | نيمار | Arabic name spelling consistency |
| rank-0099 | `title.ar` | رتّب الصفقات القياسية لأندية البريميرليج الخمسة حسب قيمة الانتقال باليورو (€) | رتّب الصفقات القياسية لأندية البريميرليغ الخمسة حسب قيمة الانتقال باليورو (€) | Arabic MSA grammar / spelling consistency |
| rank-0099 | `answers[1].name.ar` | جاك جريليش (مانشستر سيتي) | جاك غريليش (مانشستر سيتي) | Arabic name spelling consistency |
| rank-0106 | `answers[0].name.en` | Neymar Jr (2017) | Neymar Jr. (2017) | English name consistency |
| rank-0109 | `answers[0].name.en` | Neymar Jr | Neymar Jr. | English name consistency |
| rank-0112 | `answers[2].name.ar` | جود بيلينجهام (2023) | جود بيلينغهام (2023) | Arabic name spelling consistency |
| rank-0113 | `answers[0].name.en` | Neymar Jr (2017) | Neymar Jr. (2017) | English name consistency |
| rank-0115 | `title.ar` | رتّب تعاقدات البريميرليج الخمسة حسب قيمة الصفقة بالجنيه الإسترليني (£) | رتّب تعاقدات البريميرليغ الخمسة حسب قيمة الصفقة بالجنيه الإسترليني (£) | Arabic MSA grammar / spelling consistency |
| rank-0115 | `answers[3].name.ar` | جاك جريليش (2021) | جاك غريليش (2021) | Arabic name spelling consistency |
| rank-0117 | `title.ar` | رتب هؤلاء المواهب حسب قيمة صفقة انتقالهم عندما كانوا في سن المراهقة (تحت 20 عاماً) | رتّب هؤلاء المواهب حسب قيمة صفقة انتقالهم عندما كانوا في سن المراهقة (تحت 20 عاماً) | Arabic MSA grammar / spelling consistency |
| rank-0122 | `answers[0].stat.ar` | 19 هدفًا من جزاء | 19 هدفاً من جزاء | Arabic numeral / tanween / spelling normalization |
| rank-0122 | `answers[1].stat.ar` | 18 هدفًا من جزاء | 18 هدفاً من جزاء | Arabic numeral / tanween / spelling normalization |
| rank-0122 | `answers[2].stat.ar` | 16 هدفًا من جزاء | 16 هدفاً من جزاء | Arabic numeral / tanween / spelling normalization |
| rank-0122 | `answers[3].stat.ar` | 11 هدفًا من جزاء | 11 هدفاً من جزاء | Arabic numeral / tanween / spelling normalization |
| rank-0124 | `title.ar` | رتّب حراس المرمى الخمسة حسب عدد ركلات الجزاء المتصدى لها بالبريميرليج | رتّب حراس المرمى الخمسة حسب عدد ركلات الجزاء المتصدى لها بالبريميرليغ | Arabic MSA grammar / spelling consistency |
| rank-0124 | `answers[0].stat.ar` | 13 تصديًا لركلة جزاء | 13 تصدياً لركلة جزاء | Arabic numeral / tanween / spelling normalization |
| rank-0124 | `answers[1].stat.ar` | 12 تصديًا لركلة جزاء | 12 تصدياً لركلة جزاء | Arabic numeral / tanween / spelling normalization |
| rank-0124 | `answers[2].name.ar` | مارك شفارزر | مارك شوارزر | Arabic name spelling consistency |
| rank-0125 | `subtitle.ar` | إجمالي المباريات بشباك نظيفة (كلين شيت) في تاريخ السيريا آ | إجمالي المباريات بشباك نظيفة (كلين شيت) في تاريخ سيري آ | Arabic MSA grammar / spelling consistency |
| rank-0127 | `answers[0].stat.ar` | 131 هدفًا | 131 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0127 | `answers[1].stat.ar` | 67 هدفًا | 67 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0127 | `answers[2].stat.ar` | 46 هدفًا | 46 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0127 | `answers[3].stat.ar` | 45 هدفًا | 45 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0127 | `answers[4].stat.ar` | 43 هدفًا | 43 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0134 | `title.ar` | رتّب اللاعبين الخمسة حسب عدد الأهداف المسجلة من ضربات الجزاء في البريميرليج | رتّب اللاعبين الخمسة حسب عدد الأهداف المسجلة من ضربات الجزاء في البريميرليغ | Arabic MSA grammar / spelling consistency |
| rank-0134 | `answers[0].name.ar` | ألان شيرر | آلان شيرر | Arabic name spelling consistency |
| rank-0135 | `title.ar` | رتّب حراس المرمى الخمسة حسب إجمالي الشباك النظيفة (كلين شيت) في تاريخ البريميرليج | رتّب حراس المرمى الخمسة حسب إجمالي الشباك النظيفة (كلين شيت) في تاريخ البريميرليغ | Arabic MSA grammar / spelling consistency |
| rank-0137 | `title.ar` | رتب هؤلاء المدافعين حسب عدد الأهداف المسجلة في تاريخ الدوري الإنجليزي الممتاز | رتّب هؤلاء المدافعين حسب عدد الأهداف المسجلة في تاريخ الدوري الإنجليزي الممتاز | Arabic MSA grammar / spelling consistency |
| rank-0137 | `subtitle.ar` | مدافعون امتلكوا حساً تهديفياً عالياً في البريميرليج | مدافعون امتلكوا حساً تهديفياً عالياً في البريميرليغ | Arabic MSA grammar / spelling consistency |
| rank-0140 | `answers[3].name.en` | Neymar Jr | Neymar Jr. | English name consistency |
| rank-0140 | `answers[3].name.ar` | نيمار دا سيلفا | نيمار | Arabic name spelling consistency |
| rank-0146 | `title.ar` | رتّب صُنّاع اللعب الخمسة حسب إجمالي التمريرات الحاسمة (الاسيست) في تاريخ البريميرليج | رتّب صُنّاع اللعب الخمسة حسب إجمالي التمريرات الحاسمة (التمريرات الحاسمة) في تاريخ البريميرليغ | Arabic MSA grammar / spelling consistency |
| rank-0146 | `subtitle.ar` | إجمالي التمريرات الحاسمة في البريميرليج (1992–حتى الآن) | إجمالي التمريرات الحاسمة في البريميرليغ (1992–حتى الآن) | Arabic MSA grammar / spelling consistency |
| rank-0146 | `answers[0].name.ar` | ريان غيغز | رايان غيغز | Arabic name spelling consistency |
| rank-0147 | `title.ar` | رتّب صانعي الألعاب الخمسة حسب عدد تمريراتهم الحاسمة في تاريخ البريميرليج | رتّب صانعي الألعاب الخمسة حسب عدد تمريراتهم الحاسمة في تاريخ البريميرليغ | Arabic MSA grammar / spelling consistency |
| rank-0147 | `answers[0].name.ar` | دافيد سيلفا | ديفيد سيلفا | Arabic name spelling consistency |
| rank-0148 | `answers[0].name.en` | Neymar Jr | Neymar Jr. | English name consistency |
| rank-0150 | `title.ar` | رتب هؤلاء السحرة حسب عدد الأهداف المسجلة من ركلات حرة مباشرة في مسيرتهم | رتّب هؤلاء السحرة حسب عدد الأهداف المسجلة من ركلات حرة مباشرة في مسيرتهم | Arabic MSA grammar / spelling consistency |
| rank-0151 | `answers[1].stat.ar` | 386 هدفًا | 386 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0151 | `answers[2].stat.ar` | 380 هدفًا | 380 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0151 | `answers[3].stat.ar` | 372 هدفًا | 372 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0151 | `answers[4].stat.ar` | 366 هدفًا | 366 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0152 | `title.ar` | رتّب الأساطير الخمسة حسب عدد أهدافهم في البريميرليج بقميص أرسنال | رتّب الأساطير الخمسة حسب عدد أهدافهم في البريميرليغ بقميص أرسنال | Arabic MSA grammar / spelling consistency |
| rank-0152 | `answers[0].stat.ar` | 175 هدفًا | 175 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0152 | `answers[2].stat.ar` | 96 هدفًا | 96 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0152 | `answers[3].stat.ar` | 87 هدفًا | 87 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0152 | `answers[4].stat.ar` | 73 هدفًا | 73 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0153 | `title.ar` | رتّب الأساطير الخمسة حسب عدد أهدافهم في البريميرليج بقميص تشيلسي | رتّب الأساطير الخمسة حسب عدد أهدافهم في البريميرليغ بقميص تشيلسي | Arabic MSA grammar / spelling consistency |
| rank-0153 | `answers[0].stat.ar` | 147 هدفًا | 147 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0153 | `answers[2].stat.ar` | 85 هدفًا | 85 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0153 | `answers[3].stat.ar` | 69 هدفًا | 69 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0153 | `answers[4].stat.ar` | 59 هدفًا | 59 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0154 | `answers[0].stat.ar` | 242 هدفًا | 242 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0154 | `answers[2].stat.ar` | 182 هدفًا | 182 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0154 | `answers[3].stat.ar` | 171 هدفًا | 171 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0155 | `answers[0].stat.ar` | 130 هدفًا | 130 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0155 | `answers[1].stat.ar` | 122 هدفًا | 122 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0155 | `answers[2].name.en` | Neymar Jr | Neymar Jr. | English name consistency |
| rank-0155 | `answers[3].stat.ar` | 99 هدفًا | 99 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0155 | `answers[4].stat.ar` | 94 هدفًا | 94 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0156 | `answers[0].stat.ar` | 450 هدفًا | 450 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0156 | `answers[1].stat.ar` | 354 هدفًا | 354 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0156 | `answers[2].stat.ar` | 323 هدفًا | 323 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0156 | `answers[4].stat.ar` | 290 هدفًا | 290 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0157 | `answers[0].stat.ar` | 672 هدفًا | 672 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0157 | `answers[1].stat.ar` | 232 هدفًا | 232 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0157 | `answers[2].stat.ar` | 198 هدفًا | 198 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0157 | `answers[3].stat.ar` | 194 هدفًا | 194 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0157 | `answers[4].stat.ar` | 184 هدفًا | 184 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0158 | `answers[0].stat.ar` | 253 هدفًا | 253 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0158 | `answers[1].stat.ar` | 249 هدفًا | 249 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0158 | `answers[2].stat.ar` | 237 هدفًا | 237 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0158 | `answers[3].stat.ar` | 211 هدفًا | 211 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0158 | `answers[4].stat.ar` | 179 هدفًا | 179 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0159 | `answers[0].stat.ar` | 346 هدفًا | 346 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0159 | `answers[1].stat.ar` | 285 هدفًا | 285 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0159 | `answers[2].stat.ar` | 241 هدفًا | 241 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0159 | `answers[3].stat.ar` | 221 هدفًا | 221 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0159 | `answers[4].stat.ar` | 215 هدفًا | 215 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0160 | `answers[0].stat.ar` | 563 هدفًا | 563 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0160 | `answers[1].stat.ar` | 344 هدفًا | 344 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0160 | `answers[2].stat.ar` | 245 هدفًا | 245 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0160 | `answers[3].name.ar` | كارل هاينز رومينيغه | كارل-هاينتس رومينيغه | Arabic name spelling consistency |
| rank-0160 | `answers[3].stat.ar` | 217 هدفًا | 217 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0160 | `answers[4].stat.ar` | 186 هدفًا | 186 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0161 | `answers[0].stat.ar` | 329 هدفًا | 329 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0161 | `answers[1].stat.ar` | 324 هدفًا | 324 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0161 | `answers[2].stat.ar` | 321 هدفًا | 321 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0161 | `answers[3].stat.ar` | 320 هدفًا | 320 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0161 | `answers[4].stat.ar` | 312 هدفًا | 312 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0163 | `answers[0].stat.ar` | 514 هدفًا | 514 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0163 | `answers[2].stat.ar` | 455 هدفًا | 455 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0163 | `answers[3].stat.ar` | 412 هدفًا | 412 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0163 | `answers[4].stat.ar` | 411 هدفًا | 411 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0164 | `answers[0].stat.ar` | 15 لقب | 15 لقباً | Arabic numeral / tanween / spelling normalization |
| rank-0167 | `answers[0].stat.ar` | 1,137 هدف | 1,137 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0167 | `answers[1].stat.ar` | 899 هدف | 899 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0167 | `answers[2].stat.ar` | 762 هدف | 762 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0167 | `answers[3].stat.ar` | 545 هدف | 545 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0167 | `answers[4].stat.ar` | 516 هدف | 516 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0171 | `answers[0].stat.ar` | 18 نهائي | 18 نهائياً | Arabic numeral / tanween / spelling normalization |
| rank-0171 | `answers[1].stat.ar` | 11 نهائي | 11 نهائياً | Arabic numeral / tanween / spelling normalization |
| rank-0174 | `title.ar` | رتب هذه الأندية الأوروبية الكبرى حسب عدد النهائيات الخاسرة في دوري أبطال أوروبا | رتّب هذه الأندية الأوروبية الكبرى حسب عدد النهائيات الخاسرة في دوري أبطال أوروبا | Arabic MSA grammar / spelling consistency |
| rank-0181 | `title.ar` | رتّب كبار أندية أفريقيا الخمسة حسب عدد ألقاب دوري أبطال أفريقيا | رتّب كبار أندية إفريقيا الخمسة حسب عدد ألقاب دوري أبطال إفريقيا | Arabic MSA grammar / spelling consistency |
| rank-0181 | `subtitle.ar` | أكثر الأندية تتويجاً بدوري أبطال أفريقيا عبر التاريخ | أكثر الأندية تتويجاً بدوري أبطال إفريقيا عبر التاريخ | Arabic MSA grammar / spelling consistency |
| rank-0182 | `answers[0].stat.ar` | 142 هدفًا | 142 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0182 | `answers[1].stat.ar` | 117 هدفًا | 117 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0182 | `answers[3].stat.ar` | 85 هدفًا | 85 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0182 | `answers[4].stat.ar` | 77 هدفًا | 77 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0183 | `answers[0].stat.ar` | 91 هدفًا | 91 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0183 | `answers[1].stat.ar` | 86 هدفًا | 86 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0183 | `answers[2].stat.ar` | 78 هدفًا | 78 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0183 | `answers[3].stat.ar` | 70 هدفًا | 70 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0183 | `answers[4].stat.ar` | 60 هدفًا | 60 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0184 | `answers[0].stat.ar` | 119 هدفًا | 119 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0184 | `answers[3].stat.ar` | 99 هدفًا | 99 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0184 | `answers[4].stat.ar` | 66 هدفًا | 66 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0185 | `answers[1].stat.ar` | 172 هدف | 172 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0185 | `answers[2].stat.ar` | 171 هدف | 171 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0185 | `answers[3].stat.ar` | 169 هدف | 169 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0185 | `answers[4].stat.ar` | 161 هدف | 161 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0186 | `answers[0].stat.ar` | 146 هدف | 146 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0186 | `answers[1].stat.ar` | 141 هدف | 141 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0186 | `answers[2].stat.ar` | 140 هدف | 140 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0186 | `answers[3].stat.ar` | 132 هدف | 132 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0186 | `answers[4].stat.ar` | 115 هدف | 115 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0187 | `answers[0].stat.ar` | 5.38 هدف/مباراة | 5.38 هدفاً/مباراة | Arabic numeral / tanween / spelling normalization |
| rank-0187 | `answers[1].stat.ar` | 3.60 هدف/مباراة | 3.60 هدفاً/مباراة | Arabic numeral / tanween / spelling normalization |
| rank-0187 | `answers[2].stat.ar` | 2.97 هدف/مباراة | 2.97 هدفاً/مباراة | Arabic numeral / tanween / spelling normalization |
| rank-0187 | `answers[3].stat.ar` | 2.69 هدف/مباراة | 2.69 هدفاً/مباراة | Arabic numeral / tanween / spelling normalization |
| rank-0187 | `answers[4].stat.ar` | 2.30 هدف/مباراة | 2.30 هدفاً/مباراة | Arabic numeral / tanween / spelling normalization |
| rank-0189 | `answers[0].stat.ar` | 27 هدفًا | 27 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0189 | `answers[1].stat.ar` | 25 هدفًا | 25 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0189 | `answers[2].stat.ar` | 23 هدفًا | 23 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0189 | `answers[3].stat.ar` | 19 هدفًا | 19 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0189 | `answers[4].stat.ar` | 18 هدفًا | 18 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0190 | `answers[0].stat.ar` | 13 هدفًا | 13 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0190 | `answers[1].stat.ar` | 11 هدفًا | 11 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0192 | `answers[0].stat.ar` | 133 هدفًا | 133 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0192 | `answers[1].stat.ar` | 112 هدفًا | 112 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0192 | `answers[3].stat.ar` | 94 هدفًا | 94 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0192 | `answers[4].stat.ar` | 84 هدفًا | 84 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0197 | `answers[0].stat.ar` | 14 هدفًا | 14 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0199 | `answers[2].stat.ar` | 96 هدفًا | 96 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0199 | `answers[3].stat.ar` | 89 هدفًا | 89 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0199 | `answers[4].stat.ar` | 61 هدفًا | 61 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0201 | `answers[0].stat.ar` | 132 فوزًا | 132 فوزاً | Arabic numeral / tanween / spelling normalization |
| rank-0201 | `answers[1].stat.ar` | 115 فوزًا | 115 فوزاً | Arabic numeral / tanween / spelling normalization |
| rank-0201 | `answers[3].stat.ar` | 71 فوزًا | 71 فوزاً | Arabic numeral / tanween / spelling normalization |
| rank-0201 | `answers[4].stat.ar` | 67 فوزًا | 67 فوزاً | Arabic numeral / tanween / spelling normalization |
| rank-0209 | `answers[0].stat.ar` | 12 هدفًا | 12 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0209 | `answers[1].stat.ar` | 11 هدفًا | 11 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0210 | `answers[3].name.ar` | السنغال ضد الأوروجواي (2002) | السنغال ضد الأوروغواي (2002) | Arabic name spelling consistency |
| rank-0213 | `answers[4].name.ar` | إسكتلندا | اسكتلندا | Arabic name spelling consistency |
| rank-0218 | `answers[0].stat.ar` | 483 هدفًا | 483 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0218 | `answers[1].stat.ar` | 435 هدفًا | 435 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0218 | `answers[2].stat.ar` | 418 هدفًا | 418 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0218 | `answers[3].stat.ar` | 291 هدفًا | 291 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0218 | `answers[4].stat.ar` | 267 هدفًا | 267 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0220 | `answers[0].stat.ar` | 79 فوز | 79 فوزاً | Arabic numeral / tanween / spelling normalization |
| rank-0220 | `answers[1].stat.ar` | 70 فوز | 70 فوزاً | Arabic numeral / tanween / spelling normalization |
| rank-0220 | `answers[2].stat.ar` | 54 فوز | 54 فوزاً | Arabic numeral / tanween / spelling normalization |
| rank-0220 | `answers[3].stat.ar` | 45 فوز | 45 فوزاً | Arabic numeral / tanween / spelling normalization |
| rank-0220 | `answers[4].stat.ar` | 32 فوز | 32 فوزاً | Arabic numeral / tanween / spelling normalization |
| rank-0221 | `answers[0].stat.ar` | 247 هدف | 247 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0221 | `answers[1].stat.ar` | 232 هدف | 232 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0221 | `answers[2].stat.ar` | 155 هدف | 155 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0221 | `answers[3].stat.ar` | 145 هدف | 145 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0222 | `title.ar` | رتّب أساطير أفريقيا الخمسة حسب إجمالي أهدافهم في تاريخ كأس الأمم الأفريقية | رتّب أساطير إفريقيا الخمسة حسب إجمالي أهدافهم في تاريخ كأس الأمم الإفريقية | Arabic MSA grammar / spelling consistency |
| rank-0222 | `subtitle.ar` | الأهداف في نهائيات أمم أفريقيا عبر التاريخ | الأهداف في نهائيات أمم إفريقيا عبر التاريخ | Arabic MSA grammar / spelling consistency |
| rank-0222 | `answers[0].stat.ar` | 18 هدف | 18 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0222 | `answers[1].stat.ar` | 14 هدف | 14 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0222 | `answers[2].stat.ar` | 13 هدف | 13 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0222 | `answers[3].stat.ar` | 12 هدف | 12 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0222 | `answers[4].stat.ar` | 11 هدف | 11 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0226 | `answers[2].name.ar` | لوتار ماتيوس | لوثار ماتيوس | Arabic name spelling consistency |
| rank-0227 | `answers[0].stat.ar` | 12 هدفًا | 12 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0229 | `answers[0].stat.ar` | 22 هدفًا | 22 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0229 | `answers[1].stat.ar` | 21 هدفًا | 21 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0229 | `answers[2].stat.ar` | 16 هدفًا | 16 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0229 | `answers[3].stat.ar` | 15 هدفًا | 15 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0229 | `answers[4].stat.ar` | 12 هدفًا | 12 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0230 | `answers[2].name.ar` | لوتار ماتيوس | لوثار ماتيوس | Arabic name spelling consistency |
| rank-0234 | `title.ar` | رتب هؤلاء النجوم حسب أصغرهم سناً عند تسجيل أول هدف في تاريخ كأس العالم | رتّب هؤلاء النجوم حسب أصغرهم سناً عند تسجيل أول هدف في تاريخ كأس العالم | Arabic MSA grammar / spelling consistency |
| rank-0235 | `title.ar` | رتب هؤلاء الهدافين حسب عدد المواسم التي توجوا فيها هدافاً لدوري أبطال أوروبا | رتّب هؤلاء الهدافين حسب عدد المواسم التي توجوا فيها هدافاً لدوري أبطال أوروبا | Arabic MSA grammar / spelling consistency |
| rank-0237 | `title.ar` | رتّب مواسم البريميرليج الخمسة حسب عدد النقاط المحصودة | رتّب مواسم البريميرليغ الخمسة حسب عدد النقاط المحصودة | Arabic MSA grammar / spelling consistency |
| rank-0239 | `title.ar` | رتّب مواسم البريميرليج الخمسة حسب فارق الأهداف (+/-) | رتّب مواسم البريميرليغ الخمسة حسب فارق الأهداف (+/-) | Arabic MSA grammar / spelling consistency |
| rank-0239 | `subtitle.ar` | أعلى فارق أهداف مسجل في موسم واحد بالبريميرليج | أعلى فارق أهداف مسجل في موسم واحد بالبريميرليغ | Arabic MSA grammar / spelling consistency |
| rank-0240 | `title.ar` | رتّب مواسم الفرق الخمسة حسب عدد الأهداف المسجلة في موسم واحد بالبريميرليج | رتّب مواسم الفرق الخمسة حسب عدد الأهداف المسجلة في موسم واحد بالبريميرليغ | Arabic MSA grammar / spelling consistency |
| rank-0240 | `answers[4].stat.ar` | 99 هدفًا | 99 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0241 | `title.ar` | رتّب مواسم الفرق الخمسة حسب أقل عدد أهداف مستقبلة في البريميرليج (الدفاع الأفضل أولاً) | رتّب مواسم الفرق الخمسة حسب أقل عدد أهداف مستقبلة في البريميرليغ (الدفاع الأفضل أولاً) | Arabic MSA grammar / spelling consistency |
| rank-0241 | `answers[0].stat.ar` | استقبل 15 هدفًا فقط | استقبل 15 هدفاً فقط | Arabic numeral / tanween / spelling normalization |
| rank-0241 | `answers[1].stat.ar` | استقبل 17 هدفًا فقط | استقبل 17 هدفاً فقط | Arabic numeral / tanween / spelling normalization |
| rank-0241 | `answers[2].stat.ar` | استقبل 22 هدفًا | استقبل 22 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0241 | `answers[3].stat.ar` | استقبل 23 هدفًا | استقبل 23 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0241 | `answers[4].stat.ar` | استقبل 32 هدفًا | استقبل 32 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0242 | `answers[0].stat.ar` | 175 هدفًا | 175 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0242 | `answers[1].stat.ar` | 159 هدفًا | 159 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0242 | `answers[2].stat.ar` | 158 هدفًا | 158 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0242 | `answers[3].stat.ar` | 151 هدفًا | 151 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0242 | `answers[4].stat.ar` | 99 هدفًا | 99 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0243 | `answers[0].stat.ar` | 45 هدفًا | 45 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0243 | `answers[1].stat.ar` | 43 هدفًا | 43 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0243 | `answers[2].stat.ar` | 41 هدفًا | 41 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0243 | `answers[3].stat.ar` | 40 هدفًا | 40 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0243 | `answers[4].stat.ar` | 27 هدفًا | 27 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0245 | `answers[0].stat.ar` | 43 هدفًا | 43 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0245 | `answers[1].stat.ar` | 35 هدفًا | 35 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0245 | `answers[2].stat.ar` | 33 هدفًا | 33 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0245 | `answers[3].stat.ar` | 32 هدفًا | 32 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0245 | `answers[4].stat.ar` | 30 هدفًا | 30 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0248 | `title.ar` | رتّب الأندية الخمسة حسب التدخلات الناجحة (التاكلينج) في دوري الأبطال 2025–26 | رتّب الأندية الخمسة حسب التدخلات الناجحة (التدخلات الدفاعية) في دوري الأبطال 2025–26 | Arabic MSA grammar / spelling consistency |
| rank-0248 | `answers[0].stat.ar` | 261 تدخلًا | 261 تدخلاً | Arabic numeral / tanween / spelling normalization |
| rank-0248 | `answers[1].stat.ar` | 225 تدخلًا | 225 تدخلاً | Arabic numeral / tanween / spelling normalization |
| rank-0248 | `answers[3].stat.ar` | 178 تدخلًا | 178 تدخلاً | Arabic numeral / tanween / spelling normalization |
| rank-0248 | `answers[4].stat.ar` | 177 تدخلًا | 177 تدخلاً | Arabic numeral / tanween / spelling normalization |
| rank-0249 | `answers[0].stat.ar` | 73 تصديًا | 73 تصدياً | Arabic numeral / tanween / spelling normalization |
| rank-0249 | `answers[1].stat.ar` | 68 تصديًا | 68 تصدياً | Arabic numeral / tanween / spelling normalization |
| rank-0249 | `answers[2].stat.ar` | 58 تصديًا | 58 تصدياً | Arabic numeral / tanween / spelling normalization |
| rank-0249 | `answers[3].stat.ar` | 52 تصديًا | 52 تصدياً | Arabic numeral / tanween / spelling normalization |
| rank-0249 | `answers[4].stat.ar` | 48 تصديًا | 48 تصدياً | Arabic numeral / tanween / spelling normalization |
| rank-0250 | `answers[0].stat.ar` | 32 هدفًا | 32 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0250 | `answers[1].stat.ar` | 23 هدفًا | 23 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0250 | `answers[2].stat.ar` | 22 هدفًا | 22 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0250 | `answers[3].stat.ar` | 19 هدفًا | 19 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0250 | `answers[4].stat.ar` | 18 هدفًا | 18 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0251 | `answers[0].stat.ar` | 30 هدفًا | 30 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0251 | `answers[1].stat.ar` | 29 هدفًا | 29 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0251 | `answers[2].stat.ar` | 25 هدفًا | 25 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0251 | `answers[3].stat.ar` | 23 هدفًا | 23 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0251 | `answers[4].stat.ar` | 21 هدفًا | 21 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0252 | `title.ar` | رتّب مواسم كيفين دي بروين الخمسة حسب عدد تمريراته الحاسمة في البريميرليج | رتّب مواسم كيفين دي بروين الخمسة حسب عدد تمريراته الحاسمة في البريميرليغ | Arabic MSA grammar / spelling consistency |
| rank-0253 | `answers[0].stat.ar` | 44 هدفًا | 44 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0253 | `answers[1].stat.ar` | 32 هدفًا | 32 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0253 | `answers[2].stat.ar` | 31 هدفًا | 31 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0253 | `answers[3].stat.ar` | 30 هدفًا | 30 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0253 | `answers[4].stat.ar` | 28 هدفًا | 28 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0254 | `answers[0].stat.ar` | 40 هدفًا | 40 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0254 | `answers[1].stat.ar` | 31 هدفًا | 31 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0254 | `answers[2].stat.ar` | 29 هدفًا | 29 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0254 | `answers[3].stat.ar` | 25 هدفًا | 25 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0254 | `answers[4].stat.ar` | 21 هدفًا | 21 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0255 | `subtitle.ar` | الأرقام القياسية للتمريرات الحاسمة في موسم واحد بالبريميرليج | الأرقام القياسية للتمريرات الحاسمة في موسم واحد بالبريميرليغ | Arabic MSA grammar / spelling consistency |
| rank-0255 | `answers[0].name.ar` | تيري هنري (2002–03) | تييري هنري (2002–03) | Arabic name spelling consistency |
| rank-0256 | `answers[0].stat.ar` | 17 هدفًا | 17 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0256 | `answers[1].stat.ar` | 15 هدفًا | 15 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0256 | `answers[2].stat.ar` | 14 هدفًا | 14 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0256 | `answers[3].stat.ar` | 12 هدفًا | 12 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0256 | `answers[4].stat.ar` | 11 هدفًا | 11 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0257 | `title.ar` | رتّب الحراس الخمسة حسب عدد الشباك النظيفة (كلين شيت) في موسم واحد بالبريميرليج | رتّب الحراس الخمسة حسب عدد الشباك النظيفة (كلين شيت) في موسم واحد بالبريميرليغ | Arabic MSA grammar / spelling consistency |
| rank-0257 | `answers[1].name.ar` | أدوين فان در سار (2008–09) | إدوين فان دير سار (2008–09) | Arabic name spelling consistency |
| rank-0259 | `answers[0].stat.ar` | 36 هدفًا | 36 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0259 | `answers[1].stat.ar` | 35 هدفًا | 35 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0259 | `answers[2].stat.ar` | 33 هدفًا | 33 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0259 | `answers[3].stat.ar` | 31 هدفًا | 31 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0259 | `answers[4].stat.ar` | 26 هدفًا | 26 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0260 | `answers[0].stat.ar` | 41 هدفًا | 41 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0260 | `answers[1].stat.ar` | 40 هدفًا | 40 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0260 | `answers[2].stat.ar` | 36 هدفًا | 36 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0260 | `answers[3].stat.ar` | 31 هدفًا | 31 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0260 | `answers[4].stat.ar` | 29 هدفًا | 29 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0261 | `answers[0].stat.ar` | 44 هدفًا | 44 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0261 | `answers[1].stat.ar` | 42 هدفًا | 42 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0261 | `answers[2].stat.ar` | 38 هدفًا | 38 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0261 | `answers[3].stat.ar` | 35 هدفًا | 35 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0261 | `answers[4].stat.ar` | 33 هدفًا | 33 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0262 | `answers[0].stat.ar` | 52 هدفًا | 52 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0262 | `answers[1].stat.ar` | 44 هدفًا | 44 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0262 | `answers[2].stat.ar` | 41 هدفًا | 41 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0262 | `answers[3].stat.ar` | 38 هدفًا | 38 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0262 | `answers[4].stat.ar` | 29 هدفًا | 29 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0263 | `answers[0].stat.ar` | 24 هدفًا | 24 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0263 | `answers[1].stat.ar` | 23 هدفًا | 23 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0263 | `answers[2].stat.ar` | 22 هدفًا | 22 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0264 | `answers[0].stat.ar` | 19 هدفًا في الليغا | 19 هدفاً في الليغا | Arabic numeral / tanween / spelling normalization |
| rank-0265 | `answers[0].stat.ar` | 20 هدفًا | 20 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0265 | `answers[1].stat.ar` | 15 هدفًا | 15 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0265 | `answers[2].stat.ar` | 12 هدفًا | 12 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0266 | `answers[0].subText.ar` | لاعب الموسم في البريميرليج | لاعب الموسم في البريميرليغ | Arabic subText spelling consistency |
| rank-0266 | `answers[0].stat.ar` | 27 هدفًا | 27 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0266 | `answers[1].stat.ar` | 16 هدفًا | 16 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0266 | `answers[2].stat.ar` | 15 هدفًا | 15 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0266 | `answers[3].stat.ar` | 14 هدفًا | 14 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0268 | `answers[0].stat.ar` | 25 هدفًا | 25 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0268 | `answers[1].stat.ar` | 15 هدفًا | 15 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0269 | `answers[0].stat.ar` | 15 هدفًا | 15 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0269 | `answers[1].stat.ar` | 13 هدفًا | 13 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0269 | `answers[2].stat.ar` | 12 هدفًا | 12 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0272 | `answers[0].stat.ar` | 41 هدفًا | 41 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0272 | `answers[1].stat.ar` | 35 هدفًا | 35 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0272 | `answers[2].stat.ar` | 34 هدفًا | 34 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0272 | `answers[3].stat.ar` | 30 هدفًا | 30 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0272 | `answers[4].stat.ar` | 29 هدفًا | 29 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0273 | `answers[0].stat.ar` | 33 هدفًا | 33 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0273 | `answers[1].stat.ar` | 29 هدفًا | 29 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0273 | `answers[2].stat.ar` | 28 هدفًا | 28 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0273 | `answers[3].stat.ar` | 27 هدفًا | 27 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0273 | `answers[4].stat.ar` | 18 هدفًا | 18 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0275 | `answers[0].stat.ar` | 91 هدفًا | 91 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0275 | `answers[1].stat.ar` | 85 هدفًا | 85 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0275 | `answers[2].stat.ar` | 75 هدفًا | 75 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0275 | `answers[3].stat.ar` | 72 هدفًا | 72 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0275 | `answers[4].stat.ar` | 69 هدفًا | 69 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0276 | `answers[0].stat.ar` | 50 هدفًا | 50 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0276 | `answers[1].stat.ar` | 48 هدفًا | 48 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0276 | `answers[2].stat.ar` | 41 هدفًا | 41 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0276 | `answers[3].stat.ar` | 40 هدفًا | 40 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0276 | `answers[4].name.ar` | إيرلينج هالاند (2022–23) | إيرلينغ هالاند (2022–23) | Arabic name spelling consistency |
| rank-0276 | `answers[4].stat.ar` | 36 هدفًا | 36 هدفاً | Arabic numeral / tanween / spelling normalization |
| rank-0277 | `answers[1].name.en` | Neymar Jr (2016–17) | Neymar Jr. (2016–17) | English name consistency |
| rank-0279 | `title.ar` | رتب هؤلاء المدربين الأساطير حسب إجمالي البطولات الرسمية التي حققوها في مسيرتهم التدريبية | رتّب هؤلاء المدربين الأساطير حسب إجمالي البطولات الرسمية التي حققوها في مسيرتهم التدريبية | Arabic MSA grammar / spelling consistency |
| rank-0279 | `answers[0].name.ar` | سير أليكس فيرجسون | السير أليكس فيرغسون | Arabic name spelling consistency |
| rank-0279 | `answers[1].name.ar` | بيب جوارديولا | بيب غوارديولا | Arabic name spelling consistency |

## 3. Flagged Questions (Ambiguous / Stale / Phase 2 Priority)
| ID | Flag | Title (EN) | Reason |
|---|---|---|---|
| rank-0000 | Needs Phase 2 verify | Rank these 5 Premier League seasons by total goals scored across the league | 2023-24 & historical Premier League total season goals (1,246 vs 1,084 etc.) need 2-source verification. |
| rank-0001 | Verify stats | Rank these 5 stars by official Man of the Match awards won at FIFA World Cup 2022 | Man of the Match awards at Qatar 2022 (Pulisic 2 vs Saka 1 vs Vini 0) — check FIFA official records. |
| rank-0002 | Potentially outdated | Rank these 5 English clubs by major UEFA European trophies won | Major UEFA trophies for English clubs: Chelsea won 2024–25 Conference League & Tottenham won 2024–25 Europa League + Aston Villa 2025–26 Europa League. |
| rank-0006 | Outdated (2025 CWC) | Rank these 5 clubs by official World Champion titles won (Club World Cup + Intercontinental Cup) | Chelsea won the 2025 FIFA Club World Cup (giving 2 World Champion titles, tying Corinthians). |
| rank-0010 | Outdated (2025-26 La Liga) | Rank these 5 Spanish clubs by La Liga titles won | Barcelona won La Liga in 2024–25 and 2025–26 (29 titles, not 27). |
| rank-0012 | Outdated (2025-26 Bundesliga) | Rank these 5 German clubs by Bundesliga titles won | Bayern Munich won Bundesliga in 2024–25 and 2025–26 (34 Bundesliga titles, not 33). |
| rank-0013 | Outdated (2025-26 UEL) | Rank these 5 clubs by UEFA Cup / Europa League titles won | Tottenham (2024–25) or Aston Villa vs Chelsea 2 / Man Utd 1. |
| rank-0015 | Outdated (2025 CWC) | Rank these 5 clubs by FIFA Club World Cup titles won | Chelsea won 2025 Club World Cup (2 titles); also check FIFA Intercontinental vs CWC naming. |
| rank-0016 | Outdated (2025-26 leagues) | Rank these 5 European clubs by domestic top-flight league titles won | Celtic 55, Bayern 34 Bundesliga titles, etc. — check all 5 clubs through Dec 2026. |
| rank-0021 | Time-sensitive streak | Rank these 5 dynastic clubs by most consecutive domestic league titles won | Check Europe top-5 league consecutive domestic title streaks through 2025–26. |
| rank-0025 | Verify 2025-26 UEL wins | Rank these 5 clubs by UEFA Cup / Europa League matches won | Verify UEL match wins through 2025–26 for Roma, Spurs, Inter, Sporting, Sevilla. |
| rank-0031 | Outdated (Salah PL goals) | Rank these 5 Premier League legends by total Premier League goals scored | Mohamed Salah stands at 193 PL goals as of Dec 2026 (listed as 188). |
| rank-0047 | Verify #5 hat-trick | Rank these 5 fastest hat-tricks in Premier League history (fastest time first) | rank-0047 has Ian Marshall (9m00s) vs removed duplicate rank-0233 had Ian Wright (9m00s) — verify which is #5. |
| rank-0061 | Outdated active tallies | Rank these 5 legends by official senior career goals scored | Cristiano Ronaldo & Lionel Messi career official goals (924 / 850) increased significantly by Dec 2026. |
| rank-0062 | Outdated / disputed trophy count | Rank these 5 players by total senior official trophies won in football history | Messi, Ashour, Dani Alves senior trophy counts — verify & pin Dec 2026. |
| rank-0074 | Outdated UCL goals | Rank these 5 world-class forwards by UEFA Champions League goals scored | Mohamed Salah, Erling Haaland, Thomas Müller, Antoine Griezmann UCL goals changed through 2025–26. |
| rank-0075 | Outdated UCL KO goals | Rank these 5 modern attackers by UEFA Champions League knockout stage goals | Mbappé, Haaland, Vinícius UCL knockout goals changed through 2025–26. |
| rank-0076 | Verify UCL goals through 2025-26 | Rank these 5 players by Champions League goals scored | Verify Lewandowski (109) through 2025–26 UCL. |
| rank-0080 | Ambiguous '165+' stat | Rank these African superstars by total goals scored in Premier League history | Mohamed Salah listed as '165+ goals' instead of an exact figure as of Dec 2026. |
| rank-0083 | Outdated caps | Rank these 5 players by official senior international caps won | Cristiano Ronaldo & Lionel Messi senior caps changed through late 2026. |
| rank-0100 | Outdated / subjective Peak MV | Rank these 5 Golden Boy award winners by career peak Transfermarkt market valuation (€M) | Transfermarkt peak market values change and vary by snapshot (e.g., Haaland €200m). |
| rank-0109 | Outdated cumulative fees | Rank these 5 players by total cumulative career transfer fees generated (€ Millions) | Verify cumulative career transfer fees through Dec 2026. |
| rank-0127 | Stat dispute | Rank these 5 iconic goalscoring goalkeepers by career official goals scored | Rogério Ceni 131 goals includes 2 friendlies vs 129 official competitive (like Bank #126/#616). |
| rank-0146 | Outdated KDB assists | Rank these 5 Premier League playmakers by all-time assists provided | Verify Kevin De Bruyne final Premier League assist count (118 vs 119). |
| rank-0150 | Outdated free-kick tally | Rank these set-piece wizards by career DIRECT FREE-KICK goals scored | Lionel Messi overtook Pelé's 70 direct free kicks in 2026 (~76), bumping Pelé/Ronaldinho/CR7. |
| rank-0161 | Verify UCL 2025-26 club stats | Rank these 5 clubs by European Cup / Champions League goals conceded | Verify all 2025–26 UCL cumulative club stats (rank-0161..0169, rank-0245..0249). |
| rank-0177 | Outdated FA Cup titles | Rank these 5 English clubs by total FA Cup titles won | Check 2024–25 & 2025–26 FA Cup winners against Arsenal/Man Utd/Chelsea/Man City/Newcastle. |
| rank-0185 | Outdated / verify 2026 WC goals | Rank these 5 World Cups by total goals scored | Verify exact 2026 FIFA World Cup 48-team total goals (listed 308 Goals). |
| rank-0214 | Outdated unbeaten streak | Rank these 5 national teams by longest unbeaten match streak in international football history | Spain set a new world record unbeaten run in 2026 surpassing Italy's 37 matches. |
| rank-0219 | Outdated 2026 WC titles | Rank these 5 national teams by FIFA World Cup titles won | Spain won 2026 World Cup (2nd title), check ranks for 2026 wins/goals as well. |
| rank-0279 | Outdated manager trophies | Rank these iconic managers by total official trophies won in their managerial careers | Pep Guardiola & Carlo Ancelotti trophy counts through Dec 2026. |
