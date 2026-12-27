# Growth Signal

[Open the AI academy](https://growth-signal.medthilda-teo-qing-c.chatgpt.site) · [System dashboard](https://growth-signal.medthilda-teo-qing-c.chatgpt.site/#system)

Five fictional colleagues with one to fifteen years in the organisation demonstrate AI skills through 27 dated projects and 15 course interventions. Their roles, transitions, work, goals and support plans differ. The original six-week writing study in `dist/framework.html` uses a separate cohort of 40 and never enters the academy figures.

## Run locally

Use Python 3 and Node.js 22 or newer from the repository root.

```sh
node verify.cjs
python3 -m http.server 8080 --directory dist
```

Open [the workspace](http://localhost:8080) in a modern browser. The site runs without a build, login or API key. The public GitHub source and the ChatGPT Site are updated separately.

`node verify.cjs` includes a synthetic acceptance case for text extraction, an exact source citation through submission and review, an unassessed objective with no matching evidence, and revision history after reload. It uses the existing app handlers and the deterministic local rules with simulated browser storage. It does not test the hosted Site or on-device AI. Record the full Git SHA when saving the result. Release still requires green tests for the exact head, a verifier other than the builder, and a post-publish check of the live Site.

## Try the workflow

1. In **Growth**, choose **See Jamie's example**. The read-only tour leaves the learner, dates, trend and drafts in place. Toggle **Learning design** for Dylan Wiliam’s Assessment for Learning strategies. Follow the pilot assignment from the first brief to a supervisor’s question, the reconciliation sheet, the corrected calculation and the later planning decision. Assignments, relationships and courses (ARC) use 70-20-10 as a design heuristic only.
2. In **Portfolio**, compare two complete, comparable reviews on different dates. Jamie’s original and revised intake briefs take priority when both are available. The print sheet excludes local titles, excerpts, files and notes. Reviewers and workplace observers are fictional.
3. In **System**, inspect the recommendation and next check. Incomplete coverage takes priority. Otherwise the lowest share at level 4 guides the choice, with the lowest mean breaking ties. Change the date window, inspect the source records and download the filtered CSV.
4. Use **Log work evidence** and choose **Try the synthetic example** or **Log my own**. Personal logging opens blank. Previous drafts have separate resume actions. Course links, coaching and ratings are optional. Submit the self-assessment, open the simulated review queue in System and confirm a supported score or request a revision. The queue covers all dates. Existing browser data remains local.

## Navigation and reports

[Framework](https://growth-signal.medthilda-teo-qing-c.chatgpt.site/#framework) explains evidence, ARC, the five AI pillars, scoring, sustained change, academy decisions and research limits. Its worked example uses the original profiles, independent of local entries. Follow a help link from a dashboard and use the return link to resume with the same dates and trend measure. On System, open **Explore the evidence** sections to inspect learners, change and course follow-up. Portfolio keeps scores and activity below the work comparison.

The 14- and 30-day presets end at the demo reporting date of 20 December 2026 or the latest dated academy entry, whichever is later. Custom dates are inclusive in Singapore time. Growth, Portfolio and System use the same period. The review queue always shows outstanding requests across dates.

The workforce table becomes a set of labelled learner cards on narrower screens. Select a score to inspect its source. Tab into a trend once, then use the left and right arrows, Home or End to move between dates. Enter opens that day’s reviews. Data table offers the same values as text.

With local wording rules, the full-sample shortcut can use up to 2,000 characters. Choose a shorter exact passage for longer samples. File import replaces untouched demo examples and retains custom work. Repeated text in any saved version of the same learner’s work is detected even if spacing changes.

## Scoring

The illustrative rubric gives equal weight to AI task selection, prompting and context, output verification, responsible AI use and workflow impact. Level 4 in each pillar is a demonstration target. It is a design choice for this demo.

- Every assessment has an effective date in Singapore and a separate timestamp. For each pillar, the most recent supported rating within the selected period counts. Same-day ties use the latest timestamp. Courses and self-reported practice indicators carry no points.
- A profile mean requires all five pillars. Partial projects update only supported pillars. Self-assessments and pending submissions appear as activity only. Only reviewed work enters capability scores, goals and growth. Three separately dated observations document workplace use. The dashboard shows coverage, and the records and CSV identify status and assessment method.
- The organisation score averages complete profiles once each. The initial scores are 4.0, 2.6, 4.2, 3.2 and 3.4, giving **3.48/5**. Two learners meet the target across all five pillars.
- Matched growth averages changes in the eligible Portfolio pairs. Each learner contributes once. The original intake pair has priority for Jamie if eligible. Otherwise use the first and last qualifying dates in the most recent group with a pair. Initial matched growth is **+0.56**. A trend point instead averages all eligible people as of that day, so its coverage can change.
- The project mean counts every complete assessment in the filter, including reassessments. The initial total is 86 across 27 assessments, or **3.19/5**. For each course in the filter, compare the target pillar on the last complete earlier project with the first different, explicitly linked complete project after the course through the end date. Both must be in the filter and have matching verified conditions. Courses without a target use project means. This cannot establish causation.

## Sustained change under the demo rule

The decision is independent of attendance and the raw first-to-last change. Each project uses its latest version within the filter. Complete, reviewed projects must belong to the same task family with comparable difficulty and assistance. All comparisons require a shared learner, task family, rubric version, difficulty and assistance, with verified conditions on each review. Select the most recent qualifying group with four suitably spaced dates for sustained change, independent of the scores. Only known, unchanged demo records gain metadata on upgrade. Existing local ratings and drafts remain available. A historical checkbox alone cannot establish comparability. On a shared date, only the latest eligible project enters the comparison.

The first two eligible dates form the baseline. Check 2 uses the latest date. Check 1 uses the latest remaining post-baseline date at least seven days earlier. Without four suitable dates, show insufficient evidence. A gain or decline requires at least 0.6 points in the same direction at both checks and at least one full level on two of the same pillars each time. Three one-level movements across five equally weighted pillars yield 0.6. Use integer tenths to avoid boundary errors. No net change compares the latest check with baseline. Other results fall below the threshold.

The sensitivity table varies the threshold with the same data. At 0.6, Jamie and Riley show sustained gains, Morgan returns to baseline, Taylor improves below threshold and Casey shows sustained decline. At 0.8 only Jamie meets the rule. This is a transparent coaching heuristic with synthetic examples. Statistical significance, rater agreement, actual task equivalence and causal impact remain untested.

Design references include [CDC guidance on learning transfer](https://www.cdc.gov/training-development/php/about/evaluate-training-measuring-effectiveness.html), [ETS on comparability](https://www.ets.org/Media/Research/pdf/psychometric_considerations_white_paper.pdf), [ETS scoring practices](https://www.ets.org/pdfs/about/cr_best_practices.pdf) and the [ASA statement on statistical significance](https://www.amstat.org/Asa/Files/pdfs/p-valuestatement.pdf). The thresholds are local design choices. In deployment, agree a meaningful difference with role owners, double-score samples, resolve disagreement and validate on new tasks.

## Scope

The bundled samples have authored scores. The short flow uses local wording rules. In the full flow, with an available English on-device model, the browser can suggest scores and extract course details through the Prompt API. Otherwise local wording rules provide a labelled fallback. Longer text also uses rules. Suggested course links use wording only. A quoted passage must occur in the work sample, but matching text cannot establish its accuracy. Check each passage and rubric level. This is a formative prototype and has no validated performance thresholds.

Only use synthetic, non-confidential material. Extracted text, drafts, feedback and scores stay in the current browser profile. Learner switching and reviews simulate roles without authentication or cross-device synchronisation. Earlier local course-specific work can be reassessed separately. Its original marks are excluded from the common rubric.


### Older work and exports

Use **Check older work** when a project has no saved source. Uncertain work stays in this browser, outside the review queue, score calculations, comparisons and exports. Check the original text and earlier versions, then choose **Practice example** for adapted examples or **My own work** for personal evidence. You can revisit these choices in **Browser storage**. A source change preserves the dates and review status. Known practice examples stay separate.

**Download CSV** and **Copy CSV** use the same report and reporting dates. If a mobile browser blocks downloads, copy the CSV. If automatic copying is unavailable, the site offers selectable text.

## Third-party assets

The fonts in `dist/fonts` include their SIL Open Font Licences. Mozilla PDF.js 5.6.205 in `dist/vendor` is distributed under the included Apache 2.0 licence.
