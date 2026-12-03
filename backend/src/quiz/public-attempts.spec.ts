import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { AttemptsSchema } from '../schemas/attempts.schema';
import { QuizSchema } from '../schemas/quiz.schema';
import { UserSchema } from '../schemas/user.schema';
import { QuizService } from './quiz.service';

const uri = process.env.MONGO_TEST_URI;
(uri ? describe : describe.skip)('public arena attempts', () => {
  it('counts the owner and other players per quiz and counts a resumed session once', async () => {
    const db = await mongoose
      .createConnection(uri!, {
        dbName: 'arena_test_' + new mongoose.Types.ObjectId().toHexString(),
      })
      .asPromise();
    try {
      const users = db.model('User', UserSchema);
      const quizzes = db.model('Quiz', QuizSchema);
      const attempts = db.model('attempts', AttemptsSchema);
      const service = new QuizService(users, quizzes, attempts, {
        generateQuiz: jest.fn(),
      });
      const owner = (
        await users.create({
          username: 'creator',
          email: 'creator@example.test',
        })
      )._id.toHexString();
      const player = (
        await users.create({ username: 'player', email: 'player@example.test' })
      )._id.toHexString();
      const quizId = randomUUID();
      const otherQuiz = randomUUID();
      for (const id of [quizId, otherQuiz]) {
        await quizzes.create({
          quizId: id,
          title: 'Practice arena',
          ownerId: owner,
          status: 'ANYTIME',
          isDeployed: true,
          isPractice: true,
          questions: [
            {
              questionId: 'sum',
              question: 'What is one plus one?',
              options: ['1', '2'],
              answer: '2',
            },
          ],
        });
      }
      const started = await service.createAttempt({ quizId }, owner);
      const resumed = await service.createAttempt({ quizId }, owner);
      expect(resumed.data.session.sessionId).toBe(
        started.data.session.sessionId,
      );
      await service.submitResponse(
        started.data.session.sessionId,
        {
          questionId: 'sum',
          option: '2',
        },
        owner,
      );
      const review = await service.getQuizReview(quizId, owner);
      expect(review.data.stats).toMatchObject({
        totalAttempts: 1,
        completedAttempts: 1,
        activeAttempts: 0,
      });
      expect(review.data.leaderboard).toEqual([
        expect.objectContaining({ userId: owner, score: 1 }),
      ]);
      await service.createAttempt({ quizId }, player);
      const { data } = await service.getPublicQuizzes({});
      expect(
        data.quizzes.find((quiz) => quiz.quizId === quizId)?.attemptsCount,
      ).toBe(2);
      expect(
        data.quizzes.find((quiz) => quiz.quizId === otherQuiz)?.attemptsCount,
      ).toBe(0);
    } finally {
      await db.dropDatabase();
      await db.close();
    }
  });
});
