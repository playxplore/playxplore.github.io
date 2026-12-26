// "Data collection and preparation" in plain words and for an interview, without the code rain. js/lib/clear.js puts this into the levels.
export const CLEAR = {
  theme: ['rain', 'code city', 'code rain'],      // the words of the story. They must not be needed in here: tools/check_course.mjs
  names: true, into: '.rn-intro',
  titles: ['What is it?', 'Why does it matter?', 'How do you deal with it?'],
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
  ///missing
};
