// New words of the course "Data collection and preparation": [name, what it means, an everyday comparison]. Every key starts with "rn ", so that no other course is in the way
import { addWords } from '../lib/glossary.js';

addWords({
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
