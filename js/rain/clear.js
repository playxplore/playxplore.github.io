// "Data collection and preparation" in plain words and for an interview, without the code rain. js/lib/clear.js puts this into the levels.
export const CLEAR = {
  theme: ['rain', 'code city', 'code rain'],      // the words of the story. They must not be needed in here: tools/check_course.mjs
  names: true, into: '.rn-intro',
  titles: ['What is it?', 'Why does it matter?', 'How do you deal with it?'],
  //datawork
  datawork: {
    what: 'A **data set** is a table with a clear meaning that somebody can rely on. **Raw data** is what comes in: from several places, with mistakes, gaps and different spellings.',
    why: 'A model or a report is only as good as its data. Most of the work in data projects goes into this way from raw to ready.',
    how: 'The steps are nearly always the same: **collect, look, clean, prepare, check, document**. You write them as code, so you can repeat them.',
    asked: [{ q: 'What do you do between raw data and a model?', a: ['I collect the data and keep the original. Then I look at real rows, types and gaps before I change anything. I clean types, units, spellings, duplicates and impossible values, prepare the columns for the model, check the result with rules, and document where it comes from.', 'In practice, I often go back a step, because looking at the cleaned data shows new problems. All steps are code in one pipeline, so I can run everything again when new data arrives or when I find a mistake.'], words: ['raw data', 'exploratory analysis', 'cleaning', 'pipeline', 'reproducible'] }],
  },
  //askfirst
  askfirst: {
    what: 'Before the data comes the question. It decides what **one row** stands for, what the **target** is, and which columns are allowed.',
    why: 'The same events can become three different tables. If you begin without a question, you collect the wrong things, or build a model that nobody can use.',
    how: 'Ask three things: which decision should get better? What is one row? What’s known **at the moment of the prediction**? Everything that comes later stays out.',
    asked: [{ q: 'How do you start a data project?', a: ['With the decision that somebody wants to make, and what a better answer would be worth. Then I define what one row is, what the target is, and at which moment the prediction is needed.', 'For every column, I check if it’s already known at that moment. Columns that are only filled in later stay out, even if they look very useful in the old data. I also write down how we’ll measure success, before I look at any data.'], words: ['unit of observation', 'target', 'moment of prediction', 'leakage', 'success metric'] }],
  },
  //datasources
  datasources: {
    what: 'A **data source** is the place your data comes from: your own systems, open data, an API, a website, sensors, a survey, or a company that sells data.',
    why: 'Each source shows only a part of the world, and has its own mistakes, price and rules. The choice decides what you can find out later.',
    how: 'Compare sources by five things: does it **fit** the question, how good and complete is it, how **fresh**, what does it **cost**, and **may** you use it? Then test a small sample.',
    asked: [{ q: 'How do you choose a data source?', a: ['I compare how well it fits the question, its quality and coverage, how fresh it is, its price including my own time, and whether I may use it. Rights come first, because everything else is worth nothing without them.', 'Our own data usually fits best, but it only shows our own customers. For the rest, I look for open data or an API before I think about scraping or buying. I always test a small sample, and I keep a column that says where each row comes from.'], words: ['first-party data', 'coverage', 'freshness', 'licence', 'sample'] }],
  },
  //sampling
  sampling: {
    what: 'A **sample** is the part of the world that you really look at. The **population** is what you want to talk about. **Selection bias** means that the sample differs from the population because of how it was chosen.',
    why: 'You can hardly ever ask everybody. A small random sample gives a good answer. A huge sample from the wrong place gives a wrong one, and looks very sure.',
    how: 'Choose at **random** from a complete list. If small groups matter, use a **stratified** sample: ask in each group, and weight the answers by the real size of the group.',
    asked: [{ q: 'What is selection bias, and what can you do about it?', a: ['My sample differs from the group I want to talk about, because of the way it was collected. A survey among active users doesn’t hear the ones who left. More data of the same kind doesn’t help, it only makes me surer of a wrong result.', 'I first describe who’s missing. Then I collect in the missing groups, or I weight the answers so that each group counts as much as in reality. That only works for groups that are in the sample at all. If I can’t repair it, I say clearly whom the result speaks for.'], words: ['population', 'random sample', 'stratified sampling', 'weighting', 'non-response'] }],
  },
  //pullapi
  pullapi: {
    what: 'An **API** hands out data in pages. Collecting means asking for one page after the other, until there’s no next one. That’s called **pagination**.',
    why: 'The API limits how often you may ask, connections break, and data changes while you read. A simple loop loses rows, or gets you blocked.',
    how: 'Pause between requests, wait when you get **429**, save each raw answer and your position. Next time, fetch only what has changed, and **upsert** by the id.',
    asked: [{ q: 'How do you collect a lot of data from an API?', a: ['Page by page, with a pause that keeps the rate limit. For errors that can pass, such as 429 or a lost connection, I wait and try again, a bit longer each time. I save every raw answer and the cursor, so I can go on after a break without starting again.', 'For updates, I only ask for what has changed since the last run, and write it with an upsert by the id. So I can run the job twice without doubling anything. At the end, I compare the number of rows with what the API says.'], words: ['pagination', 'rate limit', 'backoff', 'cursor', 'incremental', 'idempotent'] }],
  },
  //scraping
  scraping: {
    what: '**Web scraping** means that a program reads web pages and takes data out of their **HTML**, for example with **Beautiful Soup**.',
    why: 'Some data only exists on web pages, without an API or a download. But pages are made for people: they change without telling you, and not everything is allowed.',
    how: 'First check for an API, the terms and `robots.txt`. Then point at the parts with **CSS selectors**, go slowly, say who you are, and check the number of rows after each run.',
    asked: [{ q: 'When would you scrape a website, and what do you look out for?', a: ['Only if there’s no API or export, and if I may do it. I read the terms and robots.txt. robots.txt is a request to crawlers, not a permission and not a lock. I go slowly, identify my program, and leave out personal data.', 'Technically, I use selectors that say what a part means, not where it stands. Pages change, and a selector that finds nothing isn’t an error. So I check the number of rows and the share of empty fields after every run, and stop with an alert if they look wrong.'], words: ['CSS selector', 'robots.txt', 'terms of use', 'rate', 'monitoring'] }],
  },
  //lawfuldata
  lawfuldata: {
    what: '**Personal data** is everything that says something about a certain person. A **licence** says what you may do with somebody else’s data.',
    why: 'That you can read something doesn’t mean that you may use it. And a table without names can still show who somebody is.',
    how: 'Take only what you need. For personal data, you need a **legal basis**, such as consent, a purpose, and a date for deleting it. For everything else, read the licence.',
    asked: [{ q: 'What do you check before you use personal data?', a: ['First, whether I need it at all. Often the question can be answered without names or exact birthdays. If I need it, I check the purpose, the legal basis, for example consent or a contract, who may see it, and how long we keep it.', 'Removing the names isn’t enough. Postcode, birthday and sex together often point to one person. So I make columns coarser, check the size of the smallest group, and I don’t call data anonymous if it’s only pseudonymous. In doubt, I ask our data protection officer.'], words: ['legal basis', 'data minimisation', 'pseudonymous', 'k-anonymity', 'GDPR'] }],
  },
  //fileformats
  fileformats: {
    what: 'A file format says how a table is written to the disk. **CSV** is simple text, **JSON** can hold lists inside of rows, **Parquet** stores columns together with their types.',
    why: 'The wrong format loses types, needs ten times the space, or makes every analysis slow. A postcode can lose its zero just by saving it.',
    how: 'For exchange and small files: CSV. For nested data from an API: JSON. For large tables that you analyse often: Parquet. When you read a CSV file, tell pandas the **types**.',
    asked: [{ q: 'CSV or Parquet: when do you use which?', a: ['CSV for small files and for exchange, because everything can open it. But it has no types, so I set them when reading, for example for postcodes, which would lose their leading zero.', 'Parquet for large tables that I analyse. It stores the values column by column, so a query only reads the columns it needs. It keeps the types and compresses well. The price: people can’t read it without a tool, and single rows are slow to change.'], words: ['schema', 'column-oriented', 'compression', 'dtype'] }],
  },
  //rawlayer
  rawlayer: {
    what: 'The **raw data** is kept exactly as it came. A program makes the **cleaned** data from it, and another one the tables that are **ready** to use.',
    why: 'Your cleaning can be wrong. If the original is untouched, you repair the code and run it again. If you’ve written into the original, the truth is gone.',
    how: 'Three separate places: raw, cleaned, ready. Every step reads from one place and writes to the next, so it’s **idempotent**. Raw files get the date in their name, and nobody may change them.',
    asked: [{ q: 'Why do you keep the raw data?', a: ['Because my cleaning can be wrong, or somebody has a new question later. If the raw data is untouched, I repair the code and make everything again. I keep raw, cleaned and ready data apart, and every step is a program that can run twice without doing harm.', 'It costs storage, but that’s cheap compared with lost data. The exception is privacy: if somebody’s data has to be deleted, that counts for the raw data and the backups, too.'], words: ['immutable', 'layers', 'idempotent', 'reproducible', 'right to erasure'] }],
  },
  //explore
  explore: {
    what: '**Exploratory data analysis**, or EDA, means getting to know a data set: its rows, types, gaps, ranges and frequent values, before you change anything.',
    why: 'You can only repair what you’ve seen. Most wrong results come from something that one look would have shown.',
    how: 'Look at **random rows**, then `info()`, `isna().sum()`, `describe()` for numbers and `value_counts()` for words. Write down what’s strange, and ask somebody who knows the data.',
    asked: [{ q: 'What’s the first thing you do with a new data set?', a: ['I look at some random rows, then at the number of rows, the types, the missing values, and the smallest, largest and most common values of each column. For categories, I count all values, for ids, I look for duplicates.', 'Then I draw the distributions and compare groups, for example the sources. I make a list of strange things and ask somebody who knows the subject. I don’t clean anything before that, because otherwise I repair things that I don’t understand.'], words: ['EDA', 'distribution', 'outliers', 'missing values', 'domain expert'] }],
  },
  //tidy
  tidy: {
    what: 'A table is **tidy** if one row is one observation, one column is one variable, and one cell is one value.',
    why: 'Then filtering, grouping, drawing and training all work in the same way. In other shapes, every question needs its own trick.',
    how: '`melt` turns columns into rows and makes a wide table **long**. `pivot` does the opposite. If two values stand in one cell, split them.',
    asked: [{ q: 'What is tidy data?', a: ['Each variable is a column, each observation is a row, and each cell holds one value. A table with one column for each month isn’t tidy, because the month is a value. I make it long with melt, and then I can group by month.', 'It’s a shape for working, not for showing. For a report, a wide table is often easier to read, so I pivot it at the end. And for many models, I need one row for each observation anyway.'], words: ['variable', 'observation', 'long format', 'melt', 'pivot'] }],
  },
  //merging
  merging: {
    what: 'Combining means putting tables **below** each other (`concat`), or **beside** each other with the help of a **key** (`merge`, also called a join).',
    why: 'Joins fail silently. If a key is there twice, rows multiply and sums get too high. If keys are written differently, rows disappear.',
    how: 'Bring the key to one form, check that it’s **unique**, choose the join (`left` is the most common one), and compare the number of rows **before and after**. `validate` does it for you.',
    asked: [{ q: 'What can go wrong when you join two data sets?', a: ['Two things. If the key isn’t unique on one side, rows multiply, and every sum is too high. If the keys are written differently, or have different types, rows find no partner and disappear in an inner join.', 'So I clean the key on both sides, check that it’s unique, and use validate in pandas. I count the rows before and after, and look at the ones without a partner, for example with indicator=True. A sudden rise of unmatched rows is also a good alarm in a pipeline.'], words: ['key', 'left join', 'one-to-many', 'validate', 'unmatched rows'] }],
  },
  //datatypes
  datatypes: {
    what: 'Every column has a **data type**: text, number, date, yes or no. **Parsing** means turning a text such as “1.200,50 €” into a number.',
    why: 'You can’t calculate with text. And if the computer guesses, “1.200” quietly becomes 1.2. A wrong number that looks right is worse than an error.',
    how: 'Say how each source writes its values: decimal sign, thousands, currency, date format. What doesn’t fit becomes a gap (`errors="coerce"`), and you **count** the gaps.',
    asked: [{ q: 'How do you deal with a number column that arrives as text?', a: ['I look at which formats occur, and from which source they come. Then I convert with clear rules for the currency, the thousands and the decimal sign. What doesn’t fit becomes missing and gets counted, instead of being guessed.', 'For dates, I always give the format, because 03/04 is March or April, depending on the country. Codes such as postcodes stay text. And I write small tests with real examples, because these rules break easily when a source changes.'], words: ['dtype', 'parsing', 'locale', 'coerce', 'ISO 8601'] }],
  },
  //sameword
  sameword: {
    what: 'Values are **inconsistent** if the same thing is written in different ways: “Porto”, “porto ”, “Oporto”. The same happens with units, codes and words for “unknown”.',
    why: 'For a program, each spelling is a value of its own. Counts and averages for each city are then wrong, and nobody sees it.',
    how: 'First simple rules: remove spaces, use small letters. Then a **mapping table** with your decisions. **Fuzzy matching** helps to find candidates. Unknown new values get reported.',
    asked: [{ q: 'How do you clean categories with many spellings?', a: ['I count all values first. Then I remove spaces and differences in capital letters, which solves a large part. The rest goes through a mapping table that people can read and change. Fuzzy matching suggests candidates, but I don’t join automatically, because Ghent and Genk are two cities.', 'The table is part of the pipeline. If a new spelling appears, it’s reported instead of being dropped in silence. For units, I convert to one unit and put it into the name of the column.'], words: ['normalisation', 'mapping table', 'fuzzy matching', 'edit distance', 'units'] }],
  },
  //twins
  twins: {
    what: 'A **duplicate** is the same thing twice. **Record linkage** finds rows that mean the same, although they aren’t written the same.',
    why: 'Doubles count twice in every sum. And if the same bike is in the training and in the test data, your model looks better than it is.',
    how: 'Bring the fields to one form, compare **several** fields, and calculate a similarity. Above a **threshold**, it’s the same. In the middle, a person decides. **Blocking** saves comparisons.',
    asked: [{ q: 'How do you find duplicates without a common id?', a: ['I normalise the fields, and compare only candidates that share something, such as the postcode. That’s blocking. For each pair, I calculate a similarity from several fields, and rare agreements count more than common ones.', 'Clear pairs are joined automatically, unclear ones go to a person. Where the thresholds lie depends on the costs: joining two different customers is usually worse than leaving a double. I measure both errors on a labelled sample.'], words: ['record linkage', 'blocking', 'similarity', 'threshold', 'precision and recall'] }],
  },
  //missing
  missing: {
    what: 'A **missing value** is a field that should have a value, but is empty. pandas shows it as `NaN`, “not a number”.',
    why: 'Many models can’t calculate with gaps. And if the gaps have a pattern, dropping or filling them blindly makes your result wrong, although the table looks tidy.',
    how: 'First find out **why** the values are missing. Then **leave** them, **drop** the rows, or **fill** the gaps. Filling is called **imputation**. Write down what you did.',
    asked: [
      { q: 'How do you handle missing values?', a: ['First I find out why they’re missing. By pure chance, that’s MCAR. Depending on another column that I can see, that’s MAR. Or because of the missing value itself, that’s MNAR. To find out, I count the gaps for each group, and I ask the people who collected the data.', 'If only a few rows are missing by chance, I can drop them. If it depends on a group, I fill the gap from this group, for example with its median, or with a model. In the third case, no filling method can repair it from the table alone, so I try to get the real values, and I say so in the result. I often add a column that says “was missing”.'], words: ['MCAR', 'MAR', 'MNAR', 'imputation', 'missing indicator'] },
      { q: 'What’s wrong with filling every gap with the average?', a: ['It’s only a guess, and it’s the same guess for everybody. The spread gets too small, the connection to other columns gets weaker, and if the gaps have a pattern, the average itself is already wrong.', 'It can still be good enough as a first simple version, if only a few values are missing. I compare it with other ways on data the model hasn’t seen. And I learn the fill value only from the training data, otherwise information from the test data leaks into the training.'], words: ['spread', 'bias', 'training data', 'data leakage'] },
    ],
  },
  //outliers
  outliers: {
    what: 'An **outlier** is a value that lies far away from the others. It can be an error, a rare truth, or exactly what you’re looking for.',
    why: 'A few extreme values can ruin an average or a model. But if you delete them blindly, you may throw away the most important rows.',
    how: 'Find them with fixed limits, with the **IQR** rule, or with a picture. Then look at the rows. Repair errors, keep the truth, and use something **robust** such as the median.',
    asked: [{ q: 'Would you remove outliers?', a: ['Not automatically. First I find out what they are: a typing error, another unit, a placeholder such as 999999, or a rare but true case. Errors I repair or turn into gaps. True values stay, and I may use a median, a logarithm, or a model that isn’t sensitive to them.', 'In fraud detection or maintenance, the outliers are the goal, so removing them would destroy the task. Whatever I remove, I write down how many rows and why, and I check if the result depends on it.'], words: ['IQR', 'robust statistics', 'winsorizing', 'log transform', 'anomaly detection'] }],
  },
  //datavalid
  datavalid: {
    what: '**Validation** checks every new delivery of data with rules, before anybody uses it.',
    why: 'Data changes without telling you: a column disappears, a unit changes, a file comes twice. Without checks, you hear about it from an angry customer.',
    how: 'Check types, required fields, ranges, **unique** ids, number of rows and **freshness**. Take the limits from the past. Stop for big problems, put single bad rows into **quarantine**.',
    asked: [{ q: 'How do you make sure that data stays good?', a: ['With automatic checks on each delivery: schema, required fields, allowed ranges, unique keys, number of rows and freshness. Serious problems stop the pipeline. Single bad rows go into quarantine, and smaller changes only raise a note.', 'I set the limits from past data, and I watch the number of false alarms, because a check that always rings gets ignored. With the team that delivers the data, I agree on a data contract, so changes are announced before they break something.'], words: ['schema', 'uniqueness', 'freshness', 'quarantine', 'data contract'] }],
  },
  //encodecats
  encodecats: {
    what: '**Encoding** turns words such as “red” or “M” into numbers, because most models can only calculate with numbers.',
    why: 'The wrong way tells the model something that isn’t true. If red is 2 and blue is 1, it believes that red is twice as much as blue.',
    how: 'With a natural order: one number (**ordinal**). Without an order: a column for each value (**one-hot**). With very many values: group the rare ones, or use **target encoding**.',
    asked: [{ q: 'How do you encode categories?', a: ['If there’s a natural order, such as S, M, L, I use numbers in that order. Without an order, I use one-hot encoding. With thousands of values, one-hot gets huge and the model learns single cases by heart, so I group rare values or use target encoding.', 'With target encoding, a row must never see its own target, so I calculate it out-of-fold and pull small groups towards the overall average. I also decide what happens with values that the model has never seen. Tree models are less sensitive, and some handle categories themselves.'], words: ['ordinal', 'one-hot', 'cardinality', 'target encoding', 'unknown values'] }],
  },
  //rescale
  rescale: {
    what: '**Scaling** brings columns to a similar range, for example average 0 and spread 1. **Transforming**, for example with a logarithm, also changes the shape.',
    why: 'Many methods compare distances or learn in small steps. Then a column in euros drowns out a column in years, only because its numbers are bigger.',
    how: '**Standardise**: subtract the average, divide by the standard deviation. For long tails, take a **logarithm**. Learn the average and the spread only from the training data.',
    asked: [{ q: 'When do you need scaling?', a: ['For methods that use distances or gradients: nearest neighbours, clustering, PCA, neural networks, and regularised linear models. Decision trees and boosting don’t need it, because they only compare each column with a limit.', 'I usually standardise. Min-max is sensitive to a single extreme value. For very skewed values, such as prices, I take a logarithm first. The scaler learns only from the training data, best in a pipeline, and then the test data is transformed with the same numbers.'], words: ['standardisation', 'min-max', 'distance-based', 'log transform', 'pipeline'] }],
  },
  //newfeatures
  newfeatures: {
    what: '**Feature engineering** means making new columns from old ones, such as the age of a bike from two dates.',
    why: 'A model can only use what stands in the table. A good column says directly what it would hardly find by itself, and for tables, that often helps more than a bigger model.',
    how: 'Think about the subject: differences, **ratios**, parts of a date, averages of groups. Every feature has to be known at the moment of the prediction, and it stays only if it helps on **unseen** data.',
    asked: [{ q: 'Give an example of feature engineering.', a: ['From the date of purchase and the date of the advert, I make the age of a bike, and from that the kilometres per year. Both say more about the price than the raw dates and numbers. The ideas come from knowing the subject, so I talk to people who do.', 'I test each feature on validation data, because even a random column makes the training error a bit smaller. I also check that it’s available at prediction time, and I use the same function in training and in production.'], words: ['domain knowledge', 'ratio', 'aggregation', 'validation', 'training-serving skew'] }],
  },
  //imbalance
  imbalance: {
    what: 'Classes are **imbalanced** if one kind is much rarer than the other, such as fraud, illness or stolen bikes.',
    why: '**Accuracy** lies then. If 99 of 100 cases are harmless, a program that always says “harmless” is 99% right, and useless.',
    how: 'Measure **precision** and **recall**. Choose the limit by what the mistakes cost. Give rare cases more weight, but only in the **training** data.',
    asked: [{ q: 'What do you do with imbalanced classes?', a: ['First I change the measure: precision, recall or the precision-recall curve instead of accuracy. Then I choose the threshold by the costs of the two kinds of mistakes. Often that’s already enough.', 'If the model ignores the rare class, I use class weights, or I resample, but only the training data and only after the split. The test keeps the real distribution, otherwise the precision isn’t true. And I try to collect more real rare cases.'], words: ['precision', 'recall', 'threshold', 'class weights', 'stratified split'] }],
  },
  //leakage
  leakage: {
    what: '**Data leakage** means that a model gets information in the training that it won’t have in real life. A **split** divides the data into training and test, so you can measure honestly.',
    why: 'With a leak, the test looks fantastic, and the model fails as soon as somebody uses it. It’s one of the most common mistakes, also in published studies.',
    how: '**Split first.** Learn medians, scaling and the choice of columns only from the training data. Keep what belongs together in one part. With time, the test comes after the training.',
    asked: [{ q: 'What is data leakage, and how do you avoid it?', a: ['The model gets information that it won’t have later. Typical cases: a column that’s only filled in after the event, scaling or choosing columns before the split, the same customer in training and test, or a random split for data over time.', 'I check for every column when its value is known. I split first, by group or by time if needed, and put all steps that learn something into a pipeline. If a result is surprisingly good, or one feature is far stronger than all others, I search for a leak before I tell anybody.'], words: ['train/test split', 'pipeline', 'group split', 'time split', 'too good to be true'] }],
  },
  //labelling
  labelling: {
    what: '**Labelling** means that somebody writes the right answer next to each example, so that a model can learn from it or be tested with it.',
    why: 'A model can’t be better than its labels. And if two careful people don’t agree, the model learns a mixture of two opinions.',
    how: 'Write a **guideline** with difficult examples, let several people label the same part, and measure the agreement with **Cohen’s kappa**. A language model can label first, if people check it.',
    asked: [{ q: 'How do you get good labels?', a: ['I write guidelines with clear limits and pictures or texts of difficult cases. In a test round, several people label the same examples, and I measure the agreement with Cohen’s kappa, because plain agreement looks too good if one label is very common.', 'If it’s low, I first improve the guideline, not the people. Then I mix in some examples from a gold standard to watch the quality. A language model can label first, but I check all unsure cases and a random sample of the rest against people.'], words: ['guideline', 'inter-annotator agreement', 'Cohen’s kappa', 'gold standard', 'LLM labelling'] }],
  },
  //cleantext
  cleantext: {
    what: 'Raw web text is full of menus, adverts and rubbish. Preparing it means **extracting** the real text, **filtering** by quality, and removing doubles, private data and test questions.',
    why: 'A language model learns whatever it reads. Repeated rubbish wastes training, and test questions in the data make every result too good.',
    how: 'Simple numbers go a long way: length, share of small words, share of signs, repetition. Large projects add a small model for quality. And you always read a **sample of what was thrown away**.',
    asked: [{ q: 'How is web text prepared for training a language model?', a: ['The main text is extracted from the HTML, then come filters for language, quality and repetition. After that, near duplicates are removed, personal data is reduced, and texts that contain test questions are taken out.', 'Every filter also loses good text, for example poems, tables or dialects. So I look at samples of what stays and what goes. In the end, the only real proof is to train small models with and without a filter, and compare them.'], words: ['boilerplate removal', 'quality filter', 'deduplication', 'decontamination', 'ablation'] }],
  },
  //nearsame
  nearsame: {
    what: '**Near duplicates** are texts that are nearly the same. **MinHash** gives each text a short fingerprint, so that similar texts have similar fingerprints.',
    why: 'Copies make a model learn texts by heart, and they leak between training and test. But comparing every pair is impossible: a million texts make 500 billion pairs.',
    how: 'Cut each text into pieces of a few words (**shingles**). The share of common pieces is the **Jaccard similarity**, and MinHash estimates it. With **LSH**, only likely pairs get compared.',
    asked: [{ q: 'How do you find near duplicates among millions of texts?', a: ['Exact copies first, with a normal hash. Then I split each text into overlapping pieces of a few words and calculate a MinHash, a short fingerprint. The share of equal values estimates the Jaccard similarity of the two texts.', 'To avoid comparing all pairs, I use locality-sensitive hashing: the fingerprint is cut into bands, and only texts with an equal band are compared. The number and size of the bands decide between missed copies and extra work. It finds shared passages, but no translations or paraphrases.'], words: ['shingles', 'Jaccard', 'MinHash', 'LSH', 'bands'] }],
  },
  //redact
  redact: {
    what: '**Personal data** in texts means names, numbers, addresses, and everything else that points to one person. **Redaction** removes or replaces it.',
    why: 'Shared texts, logs and training data can give people away. A language model may even repeat a phone number that it has read.',
    how: '**Patterns** find what has a fixed form, such as emails. A model for **named entities** finds names. Replace with a placeholder, and measure on a sample what slipped through.',
    asked: [{ q: 'How do you remove personal data from text?', a: ['Patterns find things with a fixed form, such as emails and phone numbers. For names and places, I use a model for named entity recognition, because “Rose” can be a person or a flower. I replace them with placeholders such as [NAME_1], so the text stays readable.', 'I measure recall on a sample that people have marked, because what’s missed is the real risk. 98% on a million names still leaves 20,000. And even without names, somebody can be recognised by the content, so I don’t call it anonymous too quickly.'], words: ['regular expressions', 'NER', 'recall', 'placeholder', 'pseudonymisation'] }],
  },
  //pictures
  pictures: {
    what: 'Preparing pictures means: one size, the right way up, the same colours, no copies. **Data augmentation** makes more training pictures through small changes.',
    why: 'Photos come crooked, dark and in every size. And there are nearly always too few of them. A model that has only seen perfect pictures fails in real life.',
    how: 'Turn, move, crop and darken a little, just as it **really happens**. Never change the meaning: a mirrored 7 isn’t a 7. Split first, and only change the **training** pictures.',
    asked: [{ q: 'What is data augmentation?', a: ['I make changed copies of the training pictures, for example cropped, slightly turned or darker, so the model learns that these things don’t matter. The changes should be ones that happen in reality, and they must not change the label: mirroring is fine for cats, but not for digits or arrows.', 'I only do it with the training data, after the split. Otherwise nearly the same picture is in training and test. Before that, I fix the orientation, bring all pictures to one size without squeezing them, and remove near duplicates with a perceptual hash.'], words: ['augmentation', 'label-preserving', 'EXIF orientation', 'perceptual hash', 'leakage'] }],
  },
  //synthetic
  synthetic: {
    what: '**Synthetic data** is made up by a program: by rules, by a simulation, or by a model that has learned from real data.',
    why: 'It can fill gaps, test programs, and stand in for private data. But it only knows what its maker knew. It can’t tell you anything new about the world.',
    how: 'Keep the **connections** between the columns, not only the averages. Mark every made-up row, mix it with real data, and always **test on real data**.',
    asked: [{ q: 'When does synthetic data help?', a: ['For rare cases, for testing software, or when real data is private. It repeats the assumptions and mistakes of its maker, so it can’t replace missing knowledge. I check that the relationships between columns are kept, and not only the averages.', 'I mark it, mix it with real data, and test only on real data. And it isn’t automatically anonymous: a generator can memorise real rows, above all unusual ones, so I check how close the made-up rows are to real people.'], words: ['simulation', 'correlation', 'train synthetic, test real', 'memorisation', 'model collapse'] }],
  },
  //datapipe
  datapipe: {
    what: 'A **data pipeline** runs the steps from the source to the finished table by itself: fetching, cleaning, joining, checking.',
    why: 'New data arrives every day, and nobody can clean it by hand every day. Sooner or later, each step fails once, or runs twice. A good pipeline survives both.',
    how: 'A step begins when the one before is **finished**. Errors that pass get **retries**, others call a person. Each run **replaces** its day as a whole, so it’s **idempotent**, and you can run old days again (**backfill**).',
    asked: [{ q: 'What makes a good data pipeline?', a: ['Every step can run twice without doubling anything, so it’s idempotent. I usually replace a whole day or partition instead of adding rows. The day comes in from outside, so I can run old days again. There are checks between the steps, retries for errors that pass, and an alert if something is missing or late.'], words: ['idempotent', 'partition', 'retries', 'backfill', 'alerting'] }, { q: 'What’s the difference between ETL and ELT?', a: ['With ETL, I transform the data before I load it into the warehouse. With ELT, I load it raw first, and transform it inside, usually with SQL. ELT is common today, because storage is cheap, and I can repeat the transformation without fetching again. ETL still makes sense if private data must not get into the warehouse.'], words: ['extract', 'load', 'transform', 'warehouse', 'dbt'] }],
  },
  //dataversion
  dataversion: {
    what: '**Data versioning** lets you get back the exact data of an earlier result. **Lineage** shows from which sources and steps a table was made.',
    why: 'Data changes every day. Without versions, nobody can say why today’s number differs from last week’s, or make an old result again.',
    how: 'For each run, keep the version of the **code**, the **data**, the **settings**, the **packages** and the **random seed**. Keep big files outside of Git, for example with DVC. Tables in between can be made again.',
    asked: [{ q: 'How do you make a result reproducible?', a: ['I write down five things with every result: the commit of the code, the version or fingerprint of the data, the settings, the exact packages from a lock file, and the random seed. Then the same input gives the same output.', 'Big files don’t go into Git. A tool such as DVC keeps them in cheap storage, and Git only keeps a small reference. For tables, formats like Delta Lake or Iceberg can show an earlier state. If two runs differ, I compare fingerprints step by step, and find the place where they part.'], words: ['commit', 'data version', 'lock file', 'seed', 'lineage'] }],
  },
  //driftwatch
  driftwatch: {
    what: '**Data drift** means that new data looks different from the data that the model learned from. **Concept drift** means that the connection between input and result has changed.',
    why: 'A model doesn’t notice that the world has changed. It gives answers as confidently as before, and slowly gets worse, without any error message.',
    how: 'Compare the **distributions** of new data with the training data, for example with the **PSI**, and compare predictions with what really happened. Then look for the reason, before you train again.',
    asked: [{ q: 'What is data drift, and what do you do about it?', a: ['The incoming data changes compared to the training data, for example because of new customers or a new form. If the relationship between input and target changes, it’s concept drift. I compare the distributions of the columns regularly, not only the averages, and I watch the real error as soon as the true results are known.', 'When there’s an alarm, I first check if the source is broken, because retraining on broken data makes it worse. Then I check whether the model really got worse. Seasons and harmless changes don’t need anything. If it did, I retrain with newer data, and the new model has to beat the old one.'], words: ['distribution', 'PSI', 'baseline', 'concept drift', 'retraining'] }],
  },
  //datacard
  datacard: {
    what: 'A **data card** or datasheet is a short document that goes with a data set. It says what somebody can’t see in the table itself.',
    why: 'Others will use your data without asking you. If they don’t know that 99,999 means “not known”, or that villages are missing, they draw wrong conclusions.',
    how: 'Write down the **source**, what **one row** is, each **column** with its unit and codes, the **known gaps**, what you’ve changed, the **licence**, and what it’s **not for**. Do it while you work.',
    asked: [{ q: 'What belongs into the documentation of a data set?', a: ['Where it comes from, when and how it was collected, what one row stands for, and what each column means, with units and special codes. Then the known gaps, what was cleaned or filled, how reliable the labels are, the licence, and a contact.', 'The most useful part is often what it shouldn’t be used for. I write it along with the work, because later nobody remembers the decisions. Datasheets for Datasets and the data cards on Hugging Face are good templates.'], words: ['provenance', 'data dictionary', 'known gaps', 'intended use', 'licence'] }],
  },
  ///last
};
