# Growth Signal

An interactive learning and development demo. Start with a course objective, inspect evidence in a work sample, and compare later projects against a baseline.

## Run locally

With Python 3 and Node.js 22 or later installed, run these commands from the project root.

```sh
node verify.cjs
python3 -m http.server 8080 --directory dist
```

Open [the learner workspace](http://localhost:8080) in a modern browser. No build, account or API key is needed. Text extraction uses browser APIs and the bundled PDF.js distribution.

## Try the workflow

1. Select **Learner**, **Add course**, **Use example**, then **Extract course**. Check the objectives and save.
2. Select **Log baseline**, use the example and select **Match evidence**. Review the excerpts and adjust any ratings before saving.
3. Log another project using the next example. Select **Submit for review**.
4. Switch to **System**, open **Reviews** and select the submission. Add feedback and request a revision or confirm the evidence.
5. Return to **Learner** to revise, inspect the project history or print the growth portfolio. The **Projects** tab includes a CSV export.

The six-week cohort is fixed synthetic data. Test entries stay separate. The original rationale, OECD references and interpretation limits are under **Framework**.

## Scope

This is a single-browser prototype. Data including extracted document text is saved locally. Use synthetic, non-confidential materials. Role switching simulates review without authenticating reviewers. The local scores are formative suggestions. They should not be used for employment decisions or as proof of impact.

Where the browser has an available English language model, the workspace can use the on-device Prompt API. The fallback uses local rules. Check each passage against the source. A missing score remains unassessed. An overall mean requires every objective.

The public GitHub repository contains the demo source. The [public ChatGPT Site](https://growth-signal.medthilda-teo-qing-c.chatgpt.site) has its own deployment process. Changes to this repository do not automatically deploy to the Site.

## Third-party assets

The fonts in `dist/fonts` include their SIL Open Font Licences. Mozilla PDF.js 5.6.205 in `dist/vendor` is distributed under the included Apache 2.0 licence.
