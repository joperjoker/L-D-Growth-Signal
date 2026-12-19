# Growth Signal

[Open the AI academy](https://growth-signal.medthilda-teo-qing-c.chatgpt.site) · [System dashboard](https://growth-signal.medthilda-teo-qing-c.chatgpt.site/#system)

Five fictional colleagues with one to fifteen years in the organisation demonstrate AI skills through 22 dated projects. Their roles, transitions, work, goals and support plans differ. The original six-week writing study in `dist/framework.html` uses a separate cohort of 40 and never enters the academy figures.

## Run locally

Use Python 3 and Node.js 22 or newer from the repository root.

```sh
node verify.cjs
python3 -m http.server 8080 --directory dist
```

Open [the workspace](http://localhost:8080) in a modern browser. The site runs without a build, login or API key. The public GitHub source and the ChatGPT Site are updated separately.

## Try the workflow

1. Select **Switch learner** and compare Morgan’s and Riley’s profiles. Open **AI rubric** to see what levels 1–5 mean for each pillar.
2. Select **Add course**, **Use example** and **Extract course**. Check the objectives, outline and materials. Save the course and check that the competency score stays the same.
3. Open the course and log a related project. Use the example or supply a synthetic work sample. Check the passages, scores and suggested course links. Unassessed pillars stay blank.
4. **Submit for review**. Switch to **System** and open the review queue. Check each passage and add feedback. Confirming adds a new assessment. Requesting a revision preserves the scores until the next assessment.
5. Inspect the academy matrix by learner or score. Filter by assessment date and pillar. Compare the competency trend with the project mean, open a point for its source records or download CSV.
6. Switch back to the learner, set a practice goal and print the portfolio. Each distinct project counts once towards a goal using its most recent version.

## Scoring

The illustrative rubric gives equal weight to AI task selection, prompting and context, output verification, responsible AI use and workflow impact. Level 4 in each pillar is a demonstration target. It is a design choice for this demo.

- Every assessment has an effective date in Singapore and a separate timestamp. For each pillar, the most recent supported rating through the end date counts. Same-day ties use the latest timestamp. Courses and self-reported practice indicators carry no points.
- A profile mean requires all five pillars. Partial projects update only supported pillars. Reports include provisional work on save. The dashboard shows coverage, and the records and CSV identify status and assessment method.
- The organisation score averages complete profiles once each. The initial scores are 3.8, 2.8, 4.4, 3.0 and 5.0, giving **3.80/5**. Two learners meet the target across all five pillars.
- Matched growth is the average of each eligible person's change between the first and last assessment dates within the filter. Both daily snapshots must be complete. Initial matched growth is **+1.68**. A trend point instead averages all eligible people as of that day, so its coverage can change.
- The project mean counts every complete assessment in the filter, including reassessments. The initial total is 64 across 22 assessments, or **2.91/5**. The intervention table compares nearby complete projects before and after a course. This cannot establish causation.

## Scope

The bundled samples have authored scores. With an available English on-device model, the browser can suggest scores and extract course details through the Prompt API. Otherwise local wording rules provide a labelled fallback. Longer text also uses rules. Suggested course links use wording only. A quoted passage must occur in the work sample, but matching text cannot establish its accuracy. Check each passage and rubric level. This is a formative prototype and has no validated performance thresholds.

Only use synthetic, non-confidential material. Extracted text, drafts, feedback and scores stay in the current browser profile. Learner switching and reviews simulate roles without authentication or cross-device synchronisation. Earlier local course-specific work can be reassessed separately. Its original marks are excluded from the common rubric.


## Third-party assets

The fonts in `dist/fonts` include their SIL Open Font Licences. Mozilla PDF.js 5.6.205 in `dist/vendor` is distributed under the included Apache 2.0 licence.
