// New words of the course "Data collection and preparation": [name, what it means, an everyday comparison]. Every key starts with "rn ", so that no other course is in the way
import { addWords } from '../lib/glossary.js';

addWords({
  //datawork
  'rn raw data': ['Raw data', 'Data exactly as it came, before anybody has changed anything.', 'Like vegetables straight from the field.'],
  'rn data set': ['Data set', 'A collection of data that belongs together, mostly a table with a clear meaning.', 'Like a box with cards that all have the same form.'],
  'rn pandas': ['pandas', 'A Python library for working with tables. Most people import it as pd.', 'Like a spreadsheet that you control with code.'],
  'rn pipeline': ['Pipeline', 'Several steps, one after the other. Each one gets the result of the step before.', 'Like the stations in a car wash.'],
  'rn clean': ['Data cleaning', 'Finding and repairing mistakes in data: wrong types, spellings, duplicates, gaps, impossible values.', 'Like washing and sorting vegetables before cooking.'],
  'rn feature': ['Feature', 'A column that a model learns from, for example the age of a bike.', 'Like a clue for a detective.'],
  //askfirst
  'rn row': ['Unit of observation', 'What one single row of a table stands for: one bike, one visit, one city.', 'Like the question: is this one page for each child, or for each class?'],
  'rn target': ['Target', 'The column that a model should find out.', 'Like the answer on the back of a flash card.'],
  'rn prediction moment': ['Moment of the prediction', 'The time at which the answer is needed. Only what’s known by then may be used.', 'Like a bet: you have to place it before the race.'],
  'rn leak': ['Leak', 'Information that’s in the old data, but that nobody has at the moment of the prediction.', 'Like a test with the answers printed on the back.'],
  //datasources
  'rn first-party data': ['First-party data', 'Data that you’ve collected yourself, from your own users or machines.', 'Like your own diary.'],
  'rn open data': ['Open data', 'Data that anybody may use, often published by cities or offices.', 'Like a public library.'],
  'rn api': ['API', 'An official door through which programs can ask for data.', 'Like the counter of an office.'],
  'rn licence': ['Licence', 'The text that says what you may do with a data set, and under which conditions.', 'Like the rules on the back of a ticket.'],
  'rn coverage': ['Coverage', 'Which part of the world a data set really contains.', 'Like the area on a map where your phone has a signal.'],
  'rn freshness': ['Freshness', 'How old the data is when you use it.', 'Like the date on a carton of milk.'],
  //sampling
  'rn population': ['Population', 'Everybody or everything you want to say something about.', 'Like the whole pot of soup.'],
  'rn sample': ['Sample', 'The part of the population that you really look at.', 'Like one spoon of the soup.'],
  'rn random sample': ['Random sample', 'A sample in which everybody has the same chance to be chosen.', 'Like drawing names from a hat.'],
  'rn selection bias': ['Selection bias', 'The sample differs from the population because of the way it was chosen.', 'Like asking in a football stadium who likes football.'],
  'rn stratified': ['Stratified sample', 'You split the population into groups, and take a random sample from each group.', 'Like trying a spoon from each layer of a cake.'],
  'rn weight': ['Weight', 'How much one answer counts. Groups that are too small in the sample get more.', 'Like a vote that counts double.'],
  //pullapi
  'rn pagination': ['Pagination', 'An API hands out many rows in pieces, called pages.', 'Like a book that you have to turn page by page.'],
  'rn rate limit': ['Rate limit', 'How many requests an API allows in a certain time.', 'Like a door that lets in five people a minute.'],
  'rn 429': ['Status 429', 'The answer “too many requests”. You should wait.', 'Like a sign that says “please queue”.'],
  'rn backoff': ['Backoff', 'Waiting longer after each error before you try again.', 'Like knocking again after one, two, and then four minutes.'],
  'rn cursor': ['Cursor', 'A sign from the API that says where the next page begins.', 'Like a bookmark.'],
  'rn incremental': ['Incremental load', 'Fetching only what’s new or changed since the last time.', 'Like reading only today’s letters.'],
  'rn upsert': ['Upsert', 'Update and insert in one: known ids get overwritten, new ids get added.', 'Like an address book in which you correct old entries and add new ones.'],
  //scraping
  'rn html': ['HTML', 'The language web pages are written in. It says what’s a heading, a link or a picture.', 'Like the notes of an architect on a building plan.'],
  'rn selector': ['CSS selector', 'A short text that points at certain parts of a page, such as .price.', 'Like an address inside a page.'],
  'rn css class': ['Class', 'A name that web pages give to parts of the same kind.', 'Like a label on all boxes with the same content.'],
  'rn beautiful soup': ['Beautiful Soup', 'A Python library that reads HTML and finds the parts you want.', 'Like a pair of tweezers.'],
  'rn robots.txt': ['robots.txt', 'A file in which a website asks programs to leave certain parts alone.', 'Like a sign: “please don’t walk on the grass”.'],
  'rn user agent': ['User agent', 'The name with which a program introduces itself to a website.', 'Like a name tag.'],
  //lawfuldata
  'rn personal data': ['Personal data', 'Everything that says something about a certain person, also if you need other data to find out who it is.', 'Like a footprint in the snow.'],
  'rn gdpr': ['GDPR', 'The data protection law of the European Union. It says when and how personal data may be used.', 'Like traffic rules, but for data about people.'],
  'rn consent': ['Consent', 'A free and clear yes to a certain purpose. The person can take it back.', 'Like a permission to borrow the bike, but only for today.'],
  'rn data minimisation': ['Data minimisation', 'Collecting only what you really need for your purpose.', 'Like packing for a trip: every kilo has to be carried.'],
  'rn k-anonymity': ['k-anonymity', 'Everybody in the table shares their mix of columns with at least k − 1 others.', 'Like five people in the same coat.'],
  'rn pseudonymous': ['Pseudonymous', 'The name is replaced by a code. With other data, the person can still be found.', 'Like a mask that everybody at home knows.'],
  //fileformats
  'rn csv': ['CSV', 'Comma-separated values: a text file with one line for each row.', 'Like a table that somebody dictates, with “comma” between the words.'],
  'rn json': ['JSON', 'A text format in which every value has a name, and lists can stand inside of lists.', 'Like a set of labelled boxes, some with smaller boxes inside.'],
  'rn parquet': ['Parquet', 'A file format that stores tables column by column, small and with types.', 'Like a drawer for each column, instead of a card for each row.'],
  'rn schema': ['Schema', 'The description of a table: which columns there are, and which type each one has.', 'Like the printed form before somebody fills it in.'],
  'rn column store': ['Column store', 'Data in which all values of one column lie together on the disk.', 'Like a shelf that’s sorted by kind, not by person.'],
  'rn compression': ['Compression', 'Writing the same information in less space, for example “city × 500” instead of 500 times “city”.', 'Like “and so on” in a list.'],
  //rawlayer
  'rn raw layer': ['Raw layer', 'The place where data lies exactly as it came. Nobody changes it.', 'Like the negatives of a photo.'],
  'rn cleaned layer': ['Cleaned layer', 'Data with right types and spellings, made from the raw layer by a program.', 'Like washed vegetables, ready for any recipe.'],
  'rn ready layer': ['Ready layer', 'Tables that are made for one purpose, such as a report or a model.', 'Like a dish on a plate.'],
  'rn idempotent': ['Idempotent', 'Running it several times has the same result as running it once.', 'Like the button of a lift: pressing it five times changes nothing.'],
  'rn reproducible': ['Reproducible', 'Somebody else can make exactly the same result again.', 'Like a recipe with exact amounts.'],
  //explore
  'rn eda': ['EDA', 'Exploratory data analysis: getting to know data before you change it.', 'Like walking through a flat before you rent it.'],
  'rn describe': ['describe()', 'A command in pandas that shows number, average, smallest, largest and middle values of each column.', 'Like the short report at a doctor’s: height, weight, pulse.'],
  'rn distribution': ['Distribution', 'How the values of a column are spread: where many are, and where only a few.', 'Like the footprints on a beach: many near the ice cream, few far away.'],
  'rn value counts': ['value_counts()', 'A command in pandas that counts how often each value occurs.', 'Like counting the votes for each name.'],
  'rn domain expert': ['Domain expert', 'Somebody who knows the subject behind the data, for example a bike seller.', 'Like a neighbour who knows why the bell rings at noon.'],
  //tidy
  'rn tidy data': ['Tidy data', 'A table in which one row is one observation, one column is one variable, and one cell is one value.', 'Like a kitchen in which everything has exactly one place.'],
  'rn variable': ['Variable', 'Something you measure or note for each observation, such as the price.', 'Like one question in a form.'],
  'rn observation': ['Observation', 'One thing you’ve looked at, such as one bike or one day.', 'Like one filled-in form.'],
  'rn wide': ['Wide table', 'A table in which values of a variable have become columns, such as one column for each month.', 'Like a timetable with a column for each day.'],
  'rn long': ['Long table', 'A table with more rows and fewer columns, in which each value has its own row.', 'Like a diary with one line for each event.'],
  'rn melt': ['melt', 'The command in pandas that turns columns into rows.', 'Like ice that melts and runs down.'],
  'rn pivot': ['pivot', 'The command in pandas that turns rows into columns.', 'Like opening a fan.'],
  //merging
  'rn key': ['Key', 'The column that says which rows belong together in two tables.', 'Like the number on a cloakroom ticket.'],
  'rn join': ['Join', 'Putting two tables together with the help of a key. In pandas, it’s called merge.', 'Like two halves of a ticket.'],
  'rn left join': ['Left join', 'A join that keeps all rows of the left table, even without a partner.', 'Like a guest list: everybody on it stays, whether they answered or not.'],
  'rn one to many': ['One to many', 'One row on one side fits several rows on the other side.', 'Like one mother and her three children.'],
  'rn validate': ['validate', 'An option of merge that stops if a key is there more often than it should be.', 'Like a guard who checks that nobody enters twice.'],
  'rn concat': ['concat', 'Putting tables with the same columns below each other.', 'Like stapling two lists together.'],
  //missing
  'rn missing value': ['Missing value', 'A field in a table that should have a value, but is empty.', 'Like a question in a form that nobody answered.'],
  'rn nan': ['NaN', 'Short for “not a number”. pandas shows it where a value is missing.', 'Like a dash in a paper form.'],
  'rn mcar': ['Missing completely at random', 'The gaps have nothing to do with the data. Short: MCAR. Any row could have lost its value.', 'Like letters that get lost in the post.'],
  'rn mar': ['Missing at random', 'Whether a value is missing depends on another column that you can see. Short: MAR. The name is confusing, because there is a pattern.', 'Like a form that forgot a question, but only on the page for children.'],
  'rn mnar': ['Missing not at random', 'Whether a value is missing depends on the missing value itself. Short: MNAR. You can’t see that in the table alone.', 'Like people who leave the question about their weight empty.'],
  'rn imputation': ['Imputation', 'Filling a gap with a value that you’ve worked out from the other data.', 'Like guessing a word that a stain has covered.'],
  'rn median': ['Median', 'The value in the middle, when all values stand in order. A few extreme values hardly change it.', 'Like the person in the middle of a row that’s sorted by height.'],
  'rn indicator': ['Missing indicator', 'An extra column that says whether a value was missing before you filled it.', 'Like a pencil mark next to a number that you’ve only guessed.'],
  ///missing
});
