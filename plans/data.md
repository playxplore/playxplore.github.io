# Plan: Data collection and preparation

Name: **Data collection and preparation**. Status (27 December 2026): Raunak said yes to this plan, to the look and to the level "Missing values". Built since then: all 33 levels with their games and films, the practice interview, the final boss "The flood" and the poster. The course is still `hidden: 'here'` in `js/courses.js`: only your own computer shows it. Still to do by a human: listening to the films, and trying it on a real phone and in Firefox.
Theme, chosen by Raunak: **Matrix style**, so green code rain on black.

## Goal

Somebody who knows basic Python can, at the end:

- decide which data a question needs, and collect it in a fair and legal way
- turn a messy pile into a clean table, with real pandas
- prepare tables, text and pictures for a model, without fooling themselves
- explain every decision in a job interview

## Why this course

Our other courses start when the data is already there. The iris flowers are clean, the hotel has its database, RAG has its documents. In a real job, somebody has to get the data first and repair it. No course of ours explains that yet.

## One data set that grows up

The whole course works on **one task: what is a fair price for a used bike?** At the start, there are only messy adverts from several places. At the end, there's a clean, documented data set, and a small model that learns from it.

- **The adverts are made up,** and every page says so. We make them with a program, so we know the truth behind each mistake. That's why a game can really measure how well somebody has cleaned.
- **The mistakes are the usual ones:** three spellings of one city, prices with a comma, euros and pounds, the same bike twice, a price of 1 euro, a missing year, a phone number in the text.
- **One number goes through the course:** how far the small model is off, in euros. It's really calculated in the page. Good cleaning makes it better, and bad cleaning makes it look better although it isn't.

## What's real, and what isn't

| Part | In the page |
|---|---|
| Python, pandas, NumPy, Beautiful Soup | Real, in the browser (Pyodide 314.0.8: pandas 3.0.2, NumPy 2.4.6, Beautiful Soup 4.14.3). About 8 MB more, and only this course loads them. With a progress bar, like in "Python basics" |
| The small price model | Real and calculated in the page, with NumPy. scikit-learn is shown as code: it would need several MB more |
| Websites and APIs to collect from | Our own small practice pages, inside the course. Nobody's real website is touched. The page says so |
| The adverts, sellers and prices | Made up and labelled |
| Parquet, big data, pipelines on servers | They can't run in the page. Sizes and times are measured once on a computer and saved in `data/`. Simulations are labelled |
| Answers of a language model (labels, made-up data) | Recorded from a real local model and saved in `data/`, with its name |

**Good to know:** pandas 3.0 (January 2026) changed two things that many older tutorials show differently. Text has its own type `str` now, and `df["a"][mask] = 1` no longer changes the table. We teach the new way and mention the old one.

## What other courses explain

This course links to them and doesn't explain it again.

| Topic | Course |
|---|---|
| lists, dictionaries, files, JSON, dates, regular expressions | Python basics; Python, part 2 |
| tables, keys, JOIN, NULL | SQL basics |
| features, overfitting, test data | Machine learning |
| what an API is, status codes, API keys | How APIs and MCP work |
| chunks and embeddings | How RAG works |
| data warehouses | How AWS, Azure and Google Cloud work |
| question-and-answer pairs for fine-tuning | How fine-tuning works (Ghanshyam is planning it) |

**Its place:** after machine learning and before the Transformer. People need Python, tables, and an idea of what a model does with data.

## Levels

33 levels in six parts, then the interview and the final boss.

| # | id | Level | The concept in one sentence | Game |
|---|---|---|---|---|
| | | **Plan and collect** | | |
| 1 | datawork | From raw data to a data set | Data goes through the same steps each time: collect, look, clean, prepare, check, document | Send the raw adverts through the steps in different orders, and see what each order does to the price |
| 2 | askfirst | Start with the question | First the question, then what one row stands for, what you want to predict, and which columns you would know at that moment | Build the empty table for three different questions |
| 3 | datasources | Data sources | Your own data, open data, APIs, logs, surveys and bought data differ in quality, price, freshness and rights | A budget and a deadline: put the sources together until the table is covered |
| 4 | sampling | Sampling and selection bias | A sample only speaks for the group it was really taken from | Draw samples from a city you can't see, then uncover the city |
| 5 | pullapi | Collecting data from an API | Go page by page, respect the rate limit, save where you are, and fetch only what's new next time | Fetch 1,000 adverts while the API says "too fast", breaks off and changes |
| 6 | scraping | Web scraping | A program reads the HTML of a page and takes out the fields, politely, and only where it's allowed | Point at the parts of a page until the selector finds every advert, then the page changes its design |
| 7 | lawfuldata | Privacy, consent and licences | That you can read something doesn't mean that you may use it | Decide for each column and source: take it, leave it, or ask first |
| | | **Store and look** | | |
| 8 | fileformats | CSV, JSON and Parquet | CSV is simple but knows no types, JSON can be nested, Parquet stores columns, small and fast | Save the same table three ways, then answer questions against the clock |
| 9 | rawlayer | Keep the raw data | Never change the original: raw, cleaned and ready stay apart, and a program makes each from the one before | A mistake was found three steps back: get everything right again |
| 10 | explore | Exploratory data analysis | Look at shape, types, missing values, ranges and a few real rows before you change anything | A data set in the dark: a few looks have to find six hidden problems |
| 11 | tidy | Tidy data | One row is one observation, one column is one variable, one cell is one value | Turn, split and melt a table with your hands until each row is one bike |
| 12 | merging | Combining data sets | Before you join, check that the key is unique, and afterwards count the rows | Put three sources together without losing or inventing a bike |
| | | **Clean** | | |
| 13 | datatypes | Data types and parsing | "1.200,50 €" is text until you turn it into a number, and a wrong guess is worse than an error | Write the rules that turn text into numbers and dates, and strange adverts keep coming |
| 14 | sameword | Inconsistent values | Bring spellings, units and categories to one form, with a list you can check | Bring 60 spellings down to 8 cities, without joining two real ones |
| 15 | twins | Duplicates and record linkage | The same thing can be there twice without being written the same, so you compare several fields and set a limit | Two adverts, one bike? Set the limit and look at what each mistake costs |
| 16 | missing | Missing values | Ask first why a value is missing. That decides between leaving, filling and dropping | Values disappear for three different reasons: find the reason, then the right repair |
| 17 | outliers | Outliers | An outlier can be an error or the most interesting row, so look at it before you remove it | Sort the strange prices: error, rare but true, or another kind of thing |
| 18 | datavalid | Data validation | Rules check every new delivery, and stop it or put bad rows aside before they reach anybody | Write the rules, then ten deliveries arrive, some of them broken in a new way |
| | | **Prepare for a model** | | |
| 19 | encodecats | Encoding categories | Models calculate with numbers, and the way you turn words into numbers must not invent an order | Turn colours, sizes and cities into numbers, and watch what the model believes |
| 20 | rescale | Scaling and transforming numbers | Some models compare distances, so big numbers drown out small ones until both have a similar range | Find the most similar bike: price in euros against age in years |
| 21 | newfeatures | Feature engineering | A new column made from old ones can say directly what the model would hardly find | Build columns from the raw ones. Only the price on unseen bikes counts |
| 22 | imbalance | Imbalanced classes | If 99 of 100 are fine, "always fine" is 99% right and useless | Find the few stolen bikes: weights, sampling and the limit |
| 23 | leakage | Splits and data leakage | If the training knows something from the test or from the future, the result is too good to be true | A model is suspiciously good: find the four leaks |
| | | **Labels, text and pictures** | | |
| 24 | labelling | Labelling data | Clear guidelines, several people for the same examples, and a number for how much they agree | You and two others label the same bikes, then you improve the guidelines |
| 25 | cleantext | Preparing text for a language model | Take the text out of the page, filter out rubbish, and keep what people would read | Set the filters for a stream of web pages, and see what you lost |
| 26 | nearsame | Near duplicates with MinHash | Short fingerprints find almost identical texts without comparing every pair | 500 texts, 124,750 pairs: find the copies without comparing them all |
| 27 | redact | Finding and removing personal data | Names, numbers and addresses are found with patterns and models, and neither finds everything | Remove what's private. What slips through is shown, and so is what you removed for nothing |
| 28 | pictures | Preparing pictures | Same size, right rotation, no copies, and small changes that don't change the meaning | Which changes make more training pictures, and which ones make wrong labels? |
| 29 | synthetic | Synthetic data | Made-up data can fill gaps and protect people, but it only knows what its maker knew | Fill a gap with made-up bikes, then test on real ones |
| | | **Keep it running** | | |
| 30 | datapipe | Data pipelines | The same steps run by themselves each day, and running one twice does no harm | Build the pipeline, then a night with failures |
| 31 | dataversion | Versions and lineage | You can always say which data a result came from, and get exactly that data back | Two results that should be the same: find the step that differs |
| 32 | driftwatch | Data drift | The world changes, so new data slowly stops looking like the data you learned from | Watch the numbers week by week: when is it noise, and when is it a change? |
| 33 | datacard | Documenting a data set | A short sheet says where the data comes from, what's missing, and what it shouldn't be used for | Somebody wants to use your data for something else: what must the sheet say? |
| 34 | datatalk | The interview | Eight questions from easy to hard, new ones each time | Practice interview |
| | boss | The final boss | A flood of raw data hits the city, and you clean it while running | A real action game, new every time |

## One interview question for each level

The short version of each answer. Every claim is checked in the official documentation when the level is built.

1. **What do you do between raw data and a model?** I collect, look at the data, clean it, bring it into the form the model needs, check it, and document it. I often go back a step, because looking shows new problems. All steps are code, so I can repeat them.
2. **How do you start a data project?** With the decision that somebody wants to make. Then I say what one row is, what the target is, and which information exists at the moment of the prediction. Columns that only come later stay out, even if they look useful.
3. **How do you choose a data source?** I compare how well it fits the question, its quality, how fresh it is, its price, and whether I may use it. Our own data usually fits best, but it only shows our own customers. I test a small piece before I pay for a lot.
4. **What is selection bias?** My sample differs from the group I want to talk about, because of the way it was collected. A survey among users doesn't hear the ones who left. More data of the same kind doesn't help. I describe who's missing, collect there, or weight the groups.
5. **How do you collect a lot of data from an API?** Page by page, with pauses that follow the rate limit, and retries for errors that can pass. I save the raw answers and my position, so I can go on after a stop. Next time, I only fetch what has changed, and check for doubles by the id.
6. **When would you scrape a website, and how?** Only if there's no API or export and I may do it. I read the terms and `robots.txt`, go slowly, and say who I am. `robots.txt` is a request to crawlers, not a permission. Scrapers break when a page changes, so I check the number of rows and empty fields.
7. **What do you check before you use personal data?** Whether I need it at all. Then the purpose, the legal basis, for example consent, how long I keep it, and who sees it. A public profile is still personal data. For the rest, I look at the licence, and in doubt I ask the legal team.
8. **CSV or Parquet?** CSV for small files and exchange, because everything can open it. But it has no types, so a postcode can lose its leading zero. Parquet keeps types, compresses well, and reads only the columns I need. For big tables that I analyse often, I take Parquet.
9. **Why do you keep the raw data?** Because my cleaning can be wrong. If the original is untouched, I repair the code and run it again. I keep raw, cleaned and ready apart. The limit is privacy: if somebody's data has to be deleted, that counts for the raw data too.
10. **What's the first thing you do with a new data set?** I look at some real rows, then at the number of rows, types, missing values, ranges and frequent values. Then I draw distributions and ask somebody who knows the subject about strange things. I do that before cleaning, or I repair things I don't understand.
11. **What is tidy data?** Each variable is a column, each observation is a row, and each cell holds one value. So filtering, grouping and drawing all work in the same way. A table with one column for each month is wide. I make it long with `melt`. For people, the wide form is often easier to read.
12. **What can go wrong when you join two data sets?** If the key isn't unique, rows multiply, and sums are too high. If keys are written differently, rows disappear. So I check the key first, use `validate` in `merge`, count the rows before and after, and look at what found no partner.
13. **How do you deal with a number column that arrives as text?** I look at which formats occur. Then I convert with clear rules for the comma, the point and the currency. What doesn't fit becomes missing and is counted, not silently guessed. "03/04" is either March or April, and only the source can tell me.
14. **How do you clean categories?** I count the values, remove spaces and differences in upper and lower case, and map the rest with a table that people can check. Similar spelling isn't proof that it's the same. New, unknown values get reported, so that the list stays up to date.
15. **How do you find duplicates without a common id?** I bring the fields to one form, compare only candidates that share something, such as the postcode, and calculate how similar they are. A limit decides, and cases in the middle go to a person. The limit depends on what's worse: a double, or two things wrongly joined.
16. **How do you handle missing values?** First I ask why they're missing: by pure chance, depending on another column, or because of the value itself. Then I drop, fill or keep them as "missing". The average hides the spread and can mislead. I often add a column that says "was missing", and I learn the fill value only from the training data.
17. **Would you remove outliers?** Not automatically. I look whether it's an error, a different unit, or a rare but true case. Errors I correct or remove, true ones I keep, and maybe use the median or a log. For fraud, the outliers are exactly what I'm looking for. I write down what I removed.
18. **How do you make sure that data stays good?** With checks that run on each delivery: types, required fields, allowed ranges, unique keys, number of rows and freshness. Serious mistakes stop the pipeline, smaller ones go aside and raise an alert. With the supplier, I agree on this in a data contract.
19. **How do you encode categories?** Without an order, one-hot: one column for each value. With a real order such as S, M, L, numbers in that order. With thousands of values, one-hot gets huge, so I group rare ones or use target encoding, calculated in a way that a row never sees its own result.
20. **When do you need scaling?** For methods that compare distances or learn with gradients, such as nearest neighbours, clustering, PCA and neural networks. Decision trees don't need it. Standardising uses the average and the spread, and I calculate both only from the training data. For very uneven values such as prices, a log often helps.
21. **Give an example of feature engineering.** From the year of purchase and the date of the advert, I make the age of the bike. That says more about the price than both dates alone. Good features come from knowing the subject. Each one has to exist at the moment of prediction, and I keep it only if it helps on unseen data.
22. **What do you do with imbalanced classes?** First I change the measure: precision and recall instead of accuracy. Then I try class weights, sampling, or another limit for the decision. I only change the balance of the training data. The test data keeps the real one, or my result says nothing about real life.
23. **What is data leakage?** The model gets information in training that it won't have later. Typical cases: scaling before the split, the same customer in both parts, a column that's only filled in afterwards, or a random split for data over time. I split first, use a pipeline, and get suspicious when a result is very good.
24. **How do you get good labels?** I write guidelines with examples and difficult cases, and let several people label the same part. Cohen's kappa shows how much two of them agree beyond chance. Low agreement often means that the guidelines are unclear. A language model can label first, but I check it against people.
25. **How is web text prepared for training a language model?** The main text is taken out of the HTML, then come filters for language, quality and repetition, then duplicates are removed, and personal data is reduced. Test questions have to go too, or the results are too good. Each filter also loses good text, for example dialects, so I look at what was thrown away.
26. **How do you find near duplicates among millions of texts?** Comparing all pairs takes far too long. I split each text into short pieces and calculate a MinHash. It's a short fingerprint, and similar texts have similar ones. With locality-sensitive hashing, only likely pairs get compared. It estimates the overlap of words, so a translation isn't found.
27. **How do you remove personal data from text?** Patterns find things with a fixed form, such as emails, and a model finds names. I replace them with a placeholder such as [NAME], so the text stays readable. I measure what's missed on a sample. Without the name, somebody can still be recognised, so it isn't automatically anonymous.
28. **What is data augmentation?** I make changed copies of the training pictures: cropped, turned, brighter. So the model learns that these things don't matter. The change must not change the label: a mirrored letter is wrong. I only do it with the training data, after the split.
29. **When does synthetic data help?** For rare cases, for tests, or when real data is private. But it repeats the assumptions and mistakes of its maker, and rare real things are missing. I mark it, mix it with real data, and always test on real data. It can still give away real people if the generator has memorised them.
30. **What makes a good data pipeline?** Each step can be repeated without doubling anything, so it's idempotent. It has checks, logs, alerts and retries, and I can run old days again. With ETL, I change the data before loading it. With ELT, I load it raw first and change it in the warehouse.
31. **How do you make a result reproducible?** I keep the versions of the code, the data, the settings and the packages together, and fix the random numbers. Lineage shows which steps a table went through. Big files don't go into Git. A tool such as DVC keeps them elsewhere, and Git only keeps the reference.
32. **What is data drift?** The incoming data changes compared to the training data, for example after a new competitor or a new form. If the connection between input and result changes, that's concept drift. I compare distributions regularly and look at the real results. Not each change is bad, so I look for the reason before I train again.
33. **What belongs into the documentation of a data set?** Where it comes from, when and how it was collected, what a row and each column means, known gaps, the licence, and what it shouldn't be used for. Datasheets and data cards are common forms. It's written along with the work, because afterwards nobody remembers.
34. **Tell me about a messy data set you've worked with.** The question behind it, the worst problem and how I found it, my decision and its price, a number before and after, and what I'd do differently.

## The look: code rain

**The idea:** the rain isn't decoration, it's the data. At the start, raw signs fall in disorder. With every part of the course, the rain gets calmer and more orderly. At the end, it stands still in clean rows and columns. In mathematics, such a table of numbers is called a **matrix**. So the theme and the subject are the same thing.

- **The world:** a city at night that is made only of falling signs. Houses, streets, bridges and people appear because the signs flow over their shapes, really in 3D. You can walk between them.
- **Depth and light:** black with a touch of green, several layers of rain in different sizes and sharpness, a bright white-green head on every column with a glowing trail, wet streets that reflect it, fog in the distance.
- **The signs** come from the course's own adverts: numbers, prices, letters, brackets, `NaN`. No random decoration, and no signs copied from the film.
- **Colours:** green for data. Amber marks what's wrong, white what you're touching. Mistakes also get a frame or a sign, so nothing depends on colour alone.
- **Text** stands on calm, dark areas. No rain behind it, never green on green, and good contrast. With reduced motion, the rain stands still.
- **Course page:** a street through the city. Each finished level turns one house from noise into clear lines.
- **Ours, not the film's:** no names, characters, scenes, pills, sunglasses or logos from "The Matrix". Only the mood: code, green, night.

The words rain, code city, agent and matrix are the story here, so they don't appear in the interview answers.

## The final boss

**"The flood": built** (`js/rain/flood/`). A ride on the course's bike through the code city, in three rounds of about 50 seconds. Rows come towards you, faster and faster. **You can slow down time** for a moment: then you read the row, and choose the right action before it hits you: let it through, repair it, or throw it out. The time you slow down is limited, so experts do the easy ones at full speed.

- Round 1: cleaning. Types, spellings, duplicates, missing values.
- Round 2: the good and the strange. Outliers that are true, near duplicates, personal data.
- Round 3: the leak. Test data tries to get into the training data, and new kinds of mistakes appear.

At the end, the page shows what your data set did to the price model, on bikes it has never seen. Best times, three levels of difficulty, new rows every time. A calm version without a clock. No boss of ours works like this yet.

## Still to clear up

- **Space for the films:** the film repository has about 110 MB left. 34 films need about 75 to 100 MB, and Ghanshyam's course about fine-tuning needs space, too. So we make a second film repository (`film2`) before the films go online. The address stays the same.
- **pandas in the page:** about 8 MB more to load. Try it out first, and measure the start on a slow line.

## How it goes on

1. A yes from Raunak to this list and this look.
2. One picture of the look.
3. Try out pandas in the page, and make the adverts with their hidden truth.
4. One complete level with its game and film, probably level 16, "Missing values".
5. The others, the interview, the boss, the films and the poster.

## The games, one by one

Every game has three parts, new numbers each time, and something to do with your hands. `f.solve` in each game knows one good way: it helps after three misses, and the test uses it.

| Level | What you do |
|---|---|
| datawork | Put the cleaning steps in order. Real pandas runs them in your order |
| askfirst | Set the moment of the prediction on a timeline, and keep only columns that are known by then |
| datasources | Buy sources until the wall is covered, with a budget and a deadline |
| sampling | Ask people on a map, then the whole city is uncovered |
| pullapi | Set up the fetcher, and watch 20 pages come in through a rate limit and a broken line |
| scraping | Tap on parts of a page until the selector catches all adverts, also after a redesign |
| lawfuldata | Make columns coarser until nobody stands alone in the table |
| fileformats | Load blocks from a disk: once stored by rows, once by columns |
| rawlayer | Run again what is out of date, in the right order |
| explore | Find hidden problems with a limited number of looks |
| tidy | Melt, split and pivot a real table into its good form |
| merging | Clean the key, choose the join, and count the rows |
| datatypes | Build the rules while prices keep falling in |
| sameword | Bring spellings together with a slider and by hand |
| twins | Set the limit between "same bike" and "another bike" |
| outliers | Repair, keep or remove strange points, and the line follows |
| datavalid | Set the rules, then ten deliveries come in |
| encodecats | Put words onto a number line, and see what the model believes |
| rescale | Stretch the axes until the nearest bikes are really similar |
| newfeatures | Build new columns from old ones. The real model decides |
| imbalance | Set the limit: catch thieves without stopping honest people |
| leakage | Pull the plugs of suspicious columns until the result is honest |
| labelling | Label bikes, compare with two others, and sharpen the guidelines |
| cleantext | Set the filters for a stream of web pages |
| nearsame | Tune the fingerprints until the copies are found with few comparisons |
| redact | Switch on patterns, and find what still slips through |
| pictures | Choose the changes that make a real little classifier better |
| synthetic | Make missing bikes, and test them on real ones |
| datapipe | A night at the pipeline, in real time |
| dataversion | Find the step where two runs differ, with few looks |
| driftwatch | Weeks go by: press the alarm when it is a real change |
| datacard | Fill in the sheet, then three people use your data |
