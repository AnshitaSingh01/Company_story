# Company filings, told as a story

A web page that turns a company’s filings into a summary a business owner can read in about a minute. Built for a FileSure hiring assessment. The sample company, Tarangini Packaging Private Limited, and all its figures are made up.

**Live page:** https://companystory.vercel.app

## What it shows

- A headline summary with the latest revenue, profit and profit margin
- Revenue and profit or loss by financial year (April to March)
- A year-by-year story of what happened to the company
- The problems found in the data and how each was handled

You can also load your own JSON file. It is read in your browser.

## How data problems are handled

| Problem | What the page does |
|---|---|
| Amounts in rupees, lakhs and crores | Converts them to one scale |
| 2023-24 labelled lakhs, but the figures fit crores | Reads them as crores and says this is an assumption |
| Filing S1081 appears twice | Counts it once |
| 2021-22 accounts were revised | Uses the revised figures |
| No accounts for 2020-21 | Shows a gap, not zero |
| Loan repayment dated before the loan was registered | Flags the date and does not change it |
| Annual returns absent for some years | Says they are not in this file |

## Run it locally

No build step and no framework. From the project folder:

```bash
python -m http.server 8000
```

Then open http://localhost:8000

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `style.css` | Layout, colours and phone styles |
| `app.js` | Reads the filings, checks them and draws the page |
| `filings.json` | Sample data |
| `ai-chats/` | AI conversations used for this task |

## Limits

- Corrections are judgement calls based on this file alone. Confirm them against the original filings.
- A filing missing from the file does not mean it was never filed.
