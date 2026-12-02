import { Model } from 'mongoose';
import { BlogPost } from './blog.schema';

const articles = [
  {
    slug: 'how-to-turn-a-pdf-into-a-quiz',
    title: 'How to Turn a PDF into a Quiz',
    description:
      'Turn a chapter or handout into a focused quiz, check the generated questions against the source, and choose how learners will take it.',
    body: `Open [Create Quiz](/create), choose PDF / Notes, and attach the reading you want to test. Set the question count and difficulty, then generate your quiz. Before sharing it with a class, check every correct answer against the PDF.

## Start with one learning goal

Suppose your class has a twelve-page handout on the water cycle. Tomorrow’s goal is to explain what happens to water on a cold surface. Save the pages about evaporation and condensation as a short PDF. Leaving out the chapter on groundwater keeps the questions close to that goal.

## Check the questions like an editor

In the quiz editor, read the stem before you look at the options. Could you answer it from the selected pages? For a question about droplets on a cold glass, the correct option should describe water vapor cooling into liquid. An option about the glass leaking would let you spot a specific misunderstanding.

Check names, units, diagrams and answer choices against the original. If two options could both be right, narrow the question. “Which change occurs on the outside of the glass?” is easier to grade fairly than “What happens to the water?”

## Try it before sharing

Choose practice to take the quiz yourself, or choose the hosting path to prepare it for a group. Time one attempt and leave room for learners to read the longest item. For a homework activity, follow the [practice quiz study guide](/blog/how-to-use-practice-quizzes-to-study). For a lesson together, use the [live classroom guide](/blog/how-to-run-a-live-quiz-for-your-class).`,
  },
  {
    slug: 'how-to-use-practice-quizzes-to-study',
    title: 'How to Use Practice Quizzes to Study',
    description:
      'Make an online practice quiz from your notes, use missed questions to plan a second attempt, and check whether you can apply the idea in a new setting.',
    body: `To make an online practice quiz, open [Create Quiz](/create), enter a focused topic or upload your notes, generate a short set of questions, and choose practice. Take the first attempt with your notes closed. Use the result to choose what to study next.

## Write a prompt with a boundary

Try “Five questions on converting fractions to percentages, including one word problem.” A narrow prompt gives the score a clear meaning. If you are working from a teacher’s handout, [turn the PDF into a quiz](/blog/how-to-turn-a-pdf-into-a-quiz) so the vocabulary matches your course.

## Remember the reason for each answer

Before selecting an option, say the calculation or explanation aloud. For three eighths, divide three by eight and multiply by one hundred. If you guessed correctly, mark the item in your notes alongside the ones you missed. Both deserve another look.

After the attempt, make a short correction for each uncertain item. Write “I divided the denominator by the numerator” beside the calculation, then work a different fraction on paper. This gives you something more specific to revisit than a score.

## Change the example on your next attempt

The next day, try seven twentieths without looking at yesterday’s work. Explain how you know the answer should be below fifty percent before you calculate it. Once you can solve a fresh example and explain the estimate, move on to the next topic. Keep one older question in the next study session to check what stuck.`,
  },
  {
    slug: 'how-to-run-a-live-quiz-for-your-class',
    title: 'How to Run a Live Quiz for Your Class',
    description:
      'Prepare a classroom quiz, open a live session, share its join PIN, and use the results to decide what to reteach before the lesson ends.',
    body: `To host a live classroom quiz, [create a quiz](/create), review the questions, and follow the hosting path to the deployment screen. Choose live hosting, launch the session, and give students its PIN and the [join page](/join). Allow time for everyone to enter before the first question.

## Plan a five-minute check for understanding

For a lesson on slope, start with a graph where the line rises two squares for every square to the right. Follow it with a falling line and finish with a horizontal line. Ask students to bring scrap paper so the activity checks their reasoning as well as their speed.

## Open the room

Choose the access setting that fits your class. Check the joining instructions from a student device before displaying the PIN. Keep the join page and PIN on the board while students arrive. If someone cannot enter, check that they copied the current session’s PIN and meet its access requirements.

## Pause for one explanation

When the class has finished, look at the results together. If several students chose a positive slope for the falling line, redraw it and trace from left to right. Ask a pair to explain what happens to height each time the horizontal coordinate increases by one.

Finish with a fresh line on the board and have each student predict its slope. For students who need another attempt at home, make a short set using the [practice quiz guide](/blog/how-to-use-practice-quizzes-to-study).`,
  },
  {
    slug: 'how-to-write-better-multiple-choice-questions',
    title: 'How to Write Better Multiple-Choice Questions',
    description:
      'Use one learning goal, a clear stem, and plausible wrong answers to turn a rough question into a useful check for understanding.',
    body: `A good multiple-choice question tells you which idea a learner understands. Start with one decision you want them to make. Write the correct answer and its explanation before writing the alternatives.

## Ask for one decision

Instead of asking "What do you know about graphs?", try "A cyclist travels 12 km in 30 minutes. What is the average speed in kilometres per hour?" The learner has to connect distance, time and units. Put those units in the question so each choice can be a short number.

## Give each wrong answer a reason

Use 24 as the correct answer. Someone who picks 6 may have multiplied by half an hour instead of dividing. Someone who picks 0.4 may have divided by minutes without converting the result. Each answer gives you a different starting point for the next explanation. Leave out joke answers that students could discard without doing the calculation.

## Try the question without its choices

Cover the options and solve the problem. Then check whether a second choice could be correct under a reasonable reading. In [Create Quiz](/create), generate a small set on the same skill and review the stems and explanations before sharing. On the next [practice attempt](/blog/how-to-use-practice-quizzes-to-study), change the time to 45 minutes. A learner who understands the units can solve both versions.`,
  },
  {
    slug: 'how-to-review-a-quiz-attempt',
    title: 'How to Review a Quiz Attempt',
    description:
      'Use your attempt history, accuracy and time to choose one correction to practise before your next quiz.',
    body: `Open your [profile](/profile) and choose Quiz Attempted. Find the session you want by title and date. When you have tried a quiz several times, compare sessions from that same quiz so the number and difficulty of the questions stay comparable.

## Read the score alongside the time

Suppose you answered four of five questions correctly in six minutes on Monday and three of five in two minutes on Tuesday. The shorter time alone does not show better recall. Look for the decision you rushed. Did you miss a unit, misread a negative word, or guess between two possible explanations?

## Write a correction you can use

For a missed percentage question, a correction might be "I used the sale price as the denominator. I need the original price." Try a fresh example on paper. If a jacket drops from 80 to 60, the reduction is 20 out of the original 80, or 25 percent. Change the original price to 100 and explain why the same reduction gives a different percentage.

## Choose the next attempt

Use Retry in your history when you want to revisit the same quiz. Before submitting, explain your reasoning for the item you missed. If remembering the answer choices makes the quiz too easy, [make a new practice quiz](/create) with different examples. Keep the old result so you can see what changed.`,
  },
];

export async function migrateBlog(posts: Model<BlogPost>) {
  await posts.createIndexes();
  for (const article of articles) {
    const now = new Date();
    await posts.updateOne(
      { slug: article.slug },
      {
        $setOnInsert: {
          ...article,
          status: 'published',
          author: 'Quizz Craft Editorial Team',
          publishedAt: now,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true, timestamps: false },
    );
  }
}
