# Company filings story page

**Created:** 12/24/2026 22:08:41  
**Updated:** 12/25/2026 11:21:20  
**Exported:** 12/27/2026 18:44:55  
**Link:** [https://claude.ai/chat/65408a2f-36b7-3a5c-9c9d-53a9030b3dde](https://claude.ai/chat/65408a2f-36b7-3a5c-9c9d-53a9030b3dde)  

## User:

> 12/24/2026 22:08:41

I'm doing a hiring assessment. The full task is below, and I've
attached filings.json. 
[Download the filings (JSON)](https://careers.filesure.in/public/data/filings.json)
The task: tell a company’s story
Companies file forms every year, and the raw list is hard to read. Build a page that turns one made-up company’s filings into a story a business owner understands in a minute. It should:

* Show what happened to the company, year by year
* Show how revenue and profit changed
* Find the problems hidden in the data, and tell the reader how you handled them
* Make it work as well on a phone as on a laptop

Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).
Design counts as much as the code. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

* How clear and pleasant it is to use, the first time, with no instructions
* Layout, typography, spacing and colour
* How it looks and works on a phone as well as on a laptop
* What it shows when the input is empty, wrong, or very long

What to send

1. Live link to the page. It must open for anyone, without signing in.
2. Code repository. A public GitHub link, with all your code pushed.
3. Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
4. A video, 10 minutes or less, with your screen, face and voice. Show the page working, explain one design decision you are proud of, walk through the code, and show at least one place the AI got something wrong and how you caught it.

Without the AI chats and the video, the project is not reviewed.
The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.
What we look at

* Does it work? We know every problem we put in the data. We’ll check which ones you found.
* Is it well designed? Would a first-time visitor understand it and enjoy it?
* How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
* Do you understand what you built? Can you explain it simply?

My decisions:
- Plain HTML, CSS and JavaScript, no framework, because I need
  to explain and change every line in a live round.
- Reader: a business owner on a phone who has one minute.
- Order: summary first, then revenue/profit chart, then
  year-by-year story, then data problems.

Don't write code yet. First:
1. List every data problem you find, with the filing ID and how
   you would handle it. Say where you are guessing.
2. Suggest a page layout for phone and for laptop.
3. Ask me anything that is unclear.

## Assistant:

> 12/24/2026 22:09:26

> Checking whether filings.json is attached.
>
> - Checking whether filings.json is attached.
> - **Done**

I’ll check the filings file first, so the problem list comes from the actual data.

> Viewed file, ran command
>
> - Read guidance for inspecting uploaded files
> - Check for and read filings.json
> - **Done**

The file didn’t come through as an attachment, so I’ll try the download link in your task.

> Checking the later annual filing deadlines.
>
> - [careers.filesure.in/public/data/filings.json (filesure.in)](https://careers.filesure.in/public/data/filings.json)
> - Organizing the figures for each year.
> - MCA extension AGM financial year 2019-20 31 December 2020 AOC-4 due date
> - Checking the later annual filing deadlines.
> - **Done**

`filings.json` didn’t attach, so I read it from the link in your task. Please check it matches your copy. It has 19 records for Tarangini Packaging, FY 2016-17 to 2024-25.

## 1. Data problems

| # | Filing | Problem | How I’d handle it | Guess? |
|---|---|---|---|---|
| 1 | S1081 (twice) | Same filing listed twice, with dates in two formats (`29/10/2019`, `2019-10-29`) | Convert dates, count it once | No |
| 2 | S1014, S1204 and others | Money is in rupees, lakhs and crores | Convert to rupees, then display as lakh or crore | No |
| 3 | S1239 | Says ₹8.91 **lakh** revenue, between ₹6.38 crore and ₹11.25 crore | Read it as crore (profit too) and mark it “corrected” | **Yes**, though the margin (8.6%) fits its neighbours |
| 4 | S1166, S1171 | Two sets of accounts for 2021-22; the later one is marked “Revised” | Use S1171, show the old figures (₹402.9 lakh revenue, ₹31.5 lakh profit) | Low risk |
| 5 | S1190, S1102 | Loan repaid (June 2019) before it was registered (Jan 2020) | Flag it and don’t silently change the date | **Yes**: it may be 2023, judging by where the ID sits |
| 6 | None | No accounts for 2020-21 | Show an empty slot, with no estimate | No |
| 7 | None | Annual returns appear only for 2016-17, 2017-18 and 2022-23 | Say “not in this data”, not “never filed” | No |
| 8 | None | No 2025-26 accounts, though they’d normally be due by about October 2026 | Say the latest figures are for 2024-25 | **Yes**: the file may simply be older |

**Things to explain, but not call errors:**
- Shareholders go from 2 to 5. The 2019 share allotment (S1077) may be why, but the data doesn’t say.
- 2016-17 is a part year (incorporated July 2016), so growth from it looks inflated.
- S1129 (January 2021) looks late but probably isn’t. The AGM deadline for 2019-20 was extended by 3 months because of the pandemic, which put the accounts filing due date at January 30, 2021 for an AGM held on 31 December.

## 2. Layout

**Phone**, one column in your order:

```
Tarangini Packaging  · made-up data
"Sales grew from ₹18 lakh to
 ₹11.25 crore in nine years"
[Revenue] [Profit] [Margin]   ← 2024-25
⚠ 8 data issues, see how we handled them ↓
──────────
Revenue bars
Profit bars (losses below zero)
  2020-21 empty · 2023-24 marked
──────────
2024-25  what happened
2023-24  …          (newest first)
──────────
Data problems (tap to expand)
```

**Laptop:** the same order in one centred column, about 960px wide. The three numbers get more room, the chart shows a value on every bar, and years sit to the left of their events. I’d avoid a dashboard grid, which makes a first-time reader choose where to look.

Revenue and profit get **separate charts**, because on a shared scale the profit and losses would be barely visible.

## 3. Questions

Each has my default, so you can just say “go with defaults”.

1. **Should visitors be able to load their own JSON?** The “empty, wrong or very long” criterion suggests so. My default is to open with Tarangini and offer upload or paste. The checks would then be general rules, not hard-coded filing IDs.
2. **For S1239, corrected or as filed?** My default is corrected and clearly marked. The latest year’s 26% sales growth depends on this guess.
3. **Where should the loan repayment go?** My default is next to the loan in 2019-20, labelled “date doesn’t add up”. The other option is to move it to 2023, which reads better but assumes more.

---

**Sources:**

- [Corporate Laws & Corporate Governance Committee](https://www.icai.org/post/registrar-companies-various-regions-ext-agm)
- [Compliance news](https://roedl.com/insights/newsletter-indien/2020-12/compliance-news)
- [mca timeline for holding annual general meeting extended till december 31st from september 30th](https://www.scconline.com/blog/post/2020/09/09/mca-timeline-for-holding-annual-general-meeting-extended-till-december-31st-from-september-30th/)
- [Follow Us:](https://taxguru.in/?p=746425)
- [MCA Extends AGM & Annual Accounts Laying Date for 2 Lakh Indian Companies to 31.12.2020](https://www.caclubindia.com/articles/agm-due-date-extension-fy-201920-42763.asp)
- [Follow Us:](https://taxguru.in/?p=738673)
- [mca representation agmandcfss](https://www.icsi.edu/media/filer_public/b7/be/b7be08e3-e1ef-4305-9020-f73e05c07efe/mca_representation_agmandcfss.pdf)
- [Follow Us:](https://taxguru.in/?p=738879)
- [taxguru.in](https://taxguru.in/?p=752453)
- [agm due date impasse fy 2019 20 finally resolved](https://taxguru.in/company-law/agm-due-date-impasse-fy-2019-20-finally-resolved.html)
- [Business Standard](https://business-standard.com/article/news-cm/ministry-of-corporate-affairs-extends-time-to-hold-agm-for-fy-2019-20-till-december-31st-120090900261_1.html)
- [Deadline for holding AGM, Extension in due for AGm, Holding an AGM, Annual General Meeting, Ebizfiling](https://ebizfiling.com/blog/mca-extends-deadline-for-holding-agm-for-fy-2019-20-till-31st-december-2020/)
- [Corporate Laws & Corporate Governance Committee](https://icai.org/post/clcgc-eforms-aoc)
- [Follow Us:](https://taxguru.in/?p=740498)
- [Ministry of Corporate Affairs Extends Time To Hold AGM For FY 2019-20 Till December 31st](https://business-standard.com/amp/article/news-cm/ministry-of-corporate-affairs-extends-time-to-hold-agm-for-fy-2019-20-till-december-31st-120090900261_1.html)
- [MCA21 at 20: Filing extensions cannot become the new normal - BusinessToday](https://www.businesstoday.in/opinion/columns/story/mca21-at-20-filing-extensions-cannot-become-the-new-normal-564758-2026-10-30?utm_source=rssfeed)
- [Companies with a financial year ending on December 31, 2019 have their AGM extended by the MCA](https://ssrana.in/articles/mca-extends-agm-date-companies-whose-financial-year-ended-december-31-2019/)
- [Automatic AGM Extension](https://psalegal.com/?p=10334)
- [General order for extension of time to hold AGM for FY 2019-20](https://www.scconline.com/post/2020/09/09/mca-timeline-for-holding-annual-general-meeting-extended-till-december-31st-from-september-30th/)

## User:

> 12/24/2026 22:13:49

Go with defaults with two additions:

- S1239: show the filed value next to the corrected one and mark the 26% growth as based on this assumption. For uploaded files correct a unit only when the surrounding years clearly support it; otherwise just flag it.
- Loan: keep it in 2019-20 with the filed date visible. Don't state anywhere that the loan is definitely repaid   tell the  reader to confirm it.

Uploaded files should stay in the browser, and the page should
say so.

## Assistant:

> 12/24/2026 22:15:20

> Choosing how to lay out the charts and the story.
>
> - Choosing how to lay out the charts and the story.
> - **Done**

I’ll build it now as three small plain files (HTML, CSS, JavaScript), so you can explain each one.

> Checking the loan date against the filing years.
>
> - Read design guidance before building the page
> - Choosing a colour palette and visual style.
> - Page structure
> - Styles for phone and laptop
> - Data checks and page rendering
> - Checking the loan date against the filing years.
> - Presenting file(s)...
> - **Done**

I’ve built the page as `index.html`, `style.css` and `app.js`. I haven’t run it, so treat it as a first draft to test.

**To run it:** put your downloaded `filings.json`, unedited, in the same folder. Then run `python3 -m http.server` there and open `http://localhost:8000`. Double-clicking `index.html` won’t load the sample. For hosting, push all four files to GitHub and turn on Pages.

**Your two additions**
- **S1239:** the filed values appear under the chart bar, in the 2023-24 story and in the data notes. The 26% revenue growth and 33% profit growth are both labelled as based on our assumption.
- **Loan:** it stays in 2019-20 with 30 June 2019 visible. The wording is “Repayment filing” and asks the reader to confirm it.

**Choices I made that you should be able to defend**
- An uploaded unit is corrected only if the value is more than 20 times outside the years on both sides, and exactly one other unit brings it within 2 times of them. So the first and last years are never auto-corrected, only flagged.
- The charts use horizontal bars, one row per year, so values don’t collide on a phone.
- A security setting in `index.html` blocks requests to other sites, which supports the “stays in your browser” line.

**Check these first**
1. On a real phone, confirm that the chart rows and three headline numbers fit without sideways scrolling.
2. Check that the headline reads ₹18.4 lakh to ₹11.25 crore, and that 2020-21 shows as empty.
3. Paste nothing, then `hello`, then `{"filings":[]}`. Each should give a different error message.
4. Upload a copy with S1239 moved to the latest year. It should be flagged, not corrected.

Send me a phone screenshot and anything that looks wrong, and we’ll fix it.

> File: [/mnt/user-data/outputs/index.html](https://claude.ai/api/organizations/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/conversations/65408a2f-36b7-3a5c-9c9d-53a9030b3dde/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Findex.html)

> File: [/mnt/user-data/outputs/app.js](https://claude.ai/api/organizations/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/conversations/65408a2f-36b7-3a5c-9c9d-53a9030b3dde/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fapp.js)

> File: [/mnt/user-data/outputs/style.css](https://claude.ai/api/organizations/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/conversations/65408a2f-36b7-3a5c-9c9d-53a9030b3dde/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fstyle.css)

## User:

> 12/24/2026 22:25:02

![Screenshot 2026-12-24 221907.png](https://claude.ai/api/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/files/6fca7d06-d354-4283-a8b3-186378858b70/preview)

![Screenshot 2026-12-24 222155.png](https://claude.ai/api/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/files/6ee97d40-e3c4-43df-bf12-8670913e8b4e/preview)

Looking at the desktop screenshot:
1. Make the company name the clearest thing above the headline.
2. Reduce the headline size so it fits in two lines on laptop.
3. Replace "based on our unit assumption" with one short note naming the year: we read 2023-24 as crores, not lakhs.
4. Add the year to the Profit card.
5. Note that 2016-17 is a part year (incorporated July 2016).
Change only these and tell me what you changed.                                                                                                              On a mobile  screen (screenshot attached):
1. Years like 2016-17 must never break across lines.
2. Show the company name large and dark, with "This company and every figure are made up" as small text below it.
3. Remove the repeated assumption text from both cards. Put one short line under the cards: "Growth assumes 2023-24 figures are in crores, not lakhs."
4. Tighten vertical spacing above the charts.
Don't change anything else. Check the laptop view still works.

## Assistant:

> 12/24/2026 22:25:36

> Adjusting laptop-only headline sizing and spacing for mobile.
>
> - Adjusting laptop-only headline sizing and spacing for mobile.
> - **Done**

I’ll make both sets of changes, then render the page at laptop and phone widths to check them.

> Ran command
>
> - Apply the edits and render at laptop and phone widths
> - **Done**

## User:

> 12/25/2026 11:06:14

Continue

## Assistant:

> 12/25/2026 11:06:36

> Fixing a stylesheet edit that didn't match.
>
> - Fixing a stylesheet edit that didn't match.
> - **Done**

The run stopped partway: the `app.js` changes went in, but the `style.css` ones didn’t. I’ll apply those and render again.

> Checking how the headline fonts wrap.
>
> - Apply the style changes and render again
> - Check the laptop layout
> - Check the phone layout
> - Checking how the headline fonts wrap.
> - Presenting file(s)...
> - **Done**

I made your changes in `app.js` and `style.css`, so replace both files.

**Both views**
- The company name is now large and dark, with the made-up note small below it.
- The growth text is gone from both cards, replaced by one line under them: “Growth assumes 2023-24 figures are in crores, not lakhs.” You worded this note two ways, so I used the mobile version.
- The Profit card now says “Profit, 2024-25”.
- After the loss sentence it now says “2016-17 is a part year (incorporated July 2016).”
- Years like 2016-17 can no longer break at the hyphen.

**Laptop only**
- The headline is smaller and fits in two lines.

**Phone only**
- I reduced the spacing above the charts. The new part-year and growth lines take up some of that room, so the charts still start well down the first screen.

I checked renders at 1160px, 360px and 320px wide, with no sideways scrolling or script errors, and looked at the 1160px and 360px screenshots. I used a test copy of the data that I retyped, and my browser’s fonts differ from your Windows ones, so **check the two-line headline on your laptop**.

> File: [/mnt/user-data/outputs/app.js](https://claude.ai/api/organizations/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/conversations/65408a2f-36b7-3a5c-9c9d-53a9030b3dde/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fapp.js)

> File: [/mnt/user-data/outputs/style.css](https://claude.ai/api/organizations/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/conversations/65408a2f-36b7-3a5c-9c9d-53a9030b3dde/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fstyle.css)

## User:

> 12/25/2026 11:09:36

![1798177098420_image.png](https://claude.ai/api/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/files/9262c29e-20c4-4b6e-99b5-b386eae241a3/preview)

this is the final output but i want that the company data that is sample like i am making it for sample so that is auomatically the data is uploaded and option is also available

## Assistant:

> 12/25/2026 11:09:53

> Choosing a fix for the sample file.
>
> - Choosing a fix for the sample file.
> - **Done**

Your page already tries to load the sample on its own, but that fails when you double-click `index.html` or when `filings.json` isn’t in the same folder. I’ll make it work both ways.

> Ran command, presented file
>
> - Add built-in sample support and test by opening the file directly
> - Presenting file(s)...
> - **Done**

The sample company can now load by itself, even when you double-click `index.html`. You need to add one file containing the data:

1. Replace your `index.html` and `app.js` with these new ones.
2. In the same folder, create a file named `sample.js`.
3. Type `const SAMPLE = ` in it, then paste the whole contents of your original `filings.json` straight after the `=`.
4. Save, then refresh the page. The company should appear straight away.

Choosing a file, pasting JSON and “Show the sample company” all still work for switching between companies.

I tested this by opening the page directly from a folder, using my test copy of the data, and the story loaded with no error. Use your original file in step 3 so your published numbers come from the real source.

**Before you submit:** push `sample.js` to GitHub along with the other files, then open the live link in a private window to check that the company loads.

> File: [/mnt/user-data/outputs/index.html](https://claude.ai/api/organizations/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/conversations/65408a2f-36b7-3a5c-9c9d-53a9030b3dde/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Findex.html)

> File: [/mnt/user-data/outputs/app.js](https://claude.ai/api/organizations/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/conversations/65408a2f-36b7-3a5c-9c9d-53a9030b3dde/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fapp.js)

## User:

> 12/25/2026 11:12:38

![1798177315485_image.png](https://claude.ai/api/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/files/0278ebf1-bf37-4625-aab9-1f33efec76e9/preview)

this is the output but i want the ui more impressive and dark and light theme both

## Assistant:

> 12/25/2026 11:13:38

> Weighing a CSS-only theme against a script-driven one.
>
> - Weighing a CSS-only theme against a script-driven one.
> - **Done**

I’ll restyle the page and add a light/dark switch, keeping your numbers, wording and section order as they are.

> Checking the value's width against the tile.
>
> - Restyle, add theme switch, and render both themes
> - Check laptop light theme
> - Check phone dark theme
> - Checking the value's width against the tile.
> - **Done**

The phone render shows “₹1.02 crore” breaking onto two lines, so I’ll fix that and check again.

> Checking whether a price label wraps at the narrowest screen width.
>
> - Stop the card values wrapping on phones
> - Checking whether a price label wraps at the narrowest screen width.
> - Fix the narrowest width and recheck
> - Presenting file(s)...
> - **Done**

I’ve restyled the page and added a light and dark theme. Replace `index.html`, `style.css` and `app.js`, and keep your `sample.js`.

- **Summary:** it now sits on a navy panel, with the three figures in their own cards and a yellow button for the data checks.
- **Charts and story:** each chart is in a card, bars grow in on load, and the years form a timeline.
- **Themes:** the page follows the device setting on the first visit. The button at the top switches it, and the browser remembers the choice.

Your numbers, wording and section order haven’t changed.

For your live round, the theme works in two parts. `style.css` holds one set of colours for light and one for dark, and `setTheme()` at the bottom of `app.js` switches between them.

I rendered it in Linux with a test copy of the data, at laptop and phone widths, and fixed a profit figure that was wrapping on phones. **Check both themes on your own laptop and phone**, especially the headline, which should still fit in two lines on the laptop.

> File: [/mnt/user-data/outputs/style.css](https://claude.ai/api/organizations/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/conversations/65408a2f-36b7-3a5c-9c9d-53a9030b3dde/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fstyle.css)

> File: [/mnt/user-data/outputs/app.js](https://claude.ai/api/organizations/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/conversations/65408a2f-36b7-3a5c-9c9d-53a9030b3dde/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fapp.js)

> File: [/mnt/user-data/outputs/index.html](https://claude.ai/api/organizations/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/conversations/65408a2f-36b7-3a5c-9c9d-53a9030b3dde/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Findex.html)

## User:

> 12/25/2026 11:21:07

give readme of this project

## Assistant:

> 12/25/2026 11:21:20

> Checking the accuracy rules and README limitations.
>
> - Checking the accuracy rules and README limitations.
> - Write the project README
> - Presenting file(s)...
> - **Done**

I’ve written `README.md`. It covers what the page shows, how to run it, how each data problem is handled and its limitations.

Before you push it:
- Add your live link near the top.
- Save this chat into the `ai-chats` folder, since the README says it’s there. If you used other AI chats for this task, add those too.
- Read the data-problems table closely. You should be able to explain each row in your video and the live round.

> File: [/mnt/user-data/outputs/README.md](https://claude.ai/api/organizations/6d11ba29-e422-40e3-8ed1-2d6ddc216f91/conversations/65408a2f-36b7-3a5c-9c9d-53a9030b3dde/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2FREADME.md)

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
