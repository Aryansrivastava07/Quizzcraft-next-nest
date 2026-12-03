import { ConfigService } from '@nestjs/config';
import mongoose from 'mongoose';
import { AttemptsSchema } from '../schemas/attempts.schema';
import { GroupSchema } from '../schemas/group.schema';
import { OrganizationSchema } from '../schemas/organization.schema';
import { QuizSchema } from '../schemas/quiz.schema';
import { UserSchema } from '../schemas/user.schema';
import { OrganizationService } from './organization.service';

const uri = process.env.MONGO_TEST_URI;
(uri ? describe : describe.skip)('super-admin quiz table', () => {
  it('returns per-quiz question and session counts, including owner retries', async () => {
    const db = await mongoose
      .createConnection(uri!, {
        dbName:
          'admin_quiz_test_' + new mongoose.Types.ObjectId().toHexString(),
      })
      .asPromise();
    try {
      const users = db.model('User', UserSchema);
      const quizzes = db.model('Quiz', QuizSchema);
      const attempts = db.model('attempts', AttemptsSchema);
      const service = new OrganizationService(
        db.model('Organization', OrganizationSchema),
        users,
        quizzes,
        db.model('Group', GroupSchema),
        attempts,
        new ConfigService(),
      );
      const admin = await users.create({
        username: 'admin',
        email: 'admin@test.local',
        role: 'SUPER_ADMIN',
      });
      const owner = admin._id.toHexString();
      const question = {
        questionId: 'q1',
        question: 'One plus one?',
        options: ['1', '2'],
        answer: '2',
      };
      await quizzes.create({
        quizId: 'played',
        title: 'Practice',
        ownerId: owner,
        questions: [question, { ...question, questionId: 'q2' }],
      });
      await quizzes.create({
        quizId: 'empty',
        title: 'Practice',
        ownerId: owner,
        questions: [],
      });
      for (const [i, userId] of [owner, owner, 'learner'].entries()) {
        await attempts.create({
          sessionId: String(i),
          userId,
          quizId: 'played',
          isActive: i === 2,
          lastUpdateAt: new Date().toISOString(),
        });
      }
      const { data } = await service.getSuperAdminQuizzes({ userId: owner });
      expect(data.quizzes).toHaveLength(2);
      expect(data.quizzes).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            quizId: 'played',
            questionsCount: 2,
            attemptsCount: 3,
          }),
          expect.objectContaining({
            quizId: 'empty',
            questionsCount: 0,
            attemptsCount: 0,
          }),
        ]),
      );
      expect(data.quizzes[0]).not.toHaveProperty('questions');
    } finally {
      await db.dropDatabase();
      await db.close();
    }
  });
});
