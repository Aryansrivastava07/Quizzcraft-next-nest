/// <reference types="jest" />
import { QuizService } from './quiz.service';

describe('creator attempts', () => {
  const quiz = { quizId: 'draft', status: 'DRAFT', ownerId: 'author', ownerEmail: 'author@example.test',
    questions: [{ questionId: 'q1', answer: 'Blue', options: ['Blue', 'Red'] }] };
  const quizzes = { findOne: jest.fn() };
  const attempts = { findOne: jest.fn(), create: jest.fn(), findOneAndUpdate: jest.fn(), find: jest.fn() };
  const users = { findById: jest.fn(), updateOne: jest.fn() };
  const service = new QuizService(users as never, quizzes as never, attempts as never, null!);

  beforeEach(() => { jest.resetAllMocks(); quizzes.findOne.mockResolvedValue(quiz); });

  it('records a draft practice session and grades the creator through the normal submission path', async () => {
    attempts.create.mockImplementation(async session => session);
    const { data } = await service.createAttempt({ quizId: quiz.quizId }, 'author');
    const session = data.session;
    expect(attempts.create).toHaveBeenCalledWith(expect.objectContaining({ userId: 'author', quizId: 'draft', isActive: true }));
    attempts.findOne.mockResolvedValue(session);
    users.findById.mockResolvedValue({ _id: 'author' });
    attempts.findOneAndUpdate.mockImplementation(async (_filter, update) => ({ ...session, ...update.$set }));
    attempts.find.mockResolvedValue([{ score: 1 }]);
    const result = await service.submitResponse(session.sessionId, {
      questionId: 'q1', option: 'Blue', answers: [{ questionId: 'q1', option: 'Blue', timeSpentSeconds: 4 }],
    }, 'author');
    expect(result.data.score).toBe(1);
    expect(attempts.findOneAndUpdate).toHaveBeenCalledWith(
      { sessionId: session.sessionId, userId: 'author', isActive: true },
      { $set: expect.objectContaining({ isActive: false, score: 1, accuracy: 100, submittedAt: expect.any(Date) }) }, { new: true },
    );
    expect(users.updateOne).toHaveBeenCalledWith({ _id: 'author' }, { quizAttempted: 1, averageScore: 1 });
  });

  it('supports legacy email-only ownership while keeping other users out of drafts', async () => {
    quizzes.findOne.mockResolvedValue({ ...quiz, ownerId: null });
    await expect(service.createAttempt({ quizId: 'draft' }, 'other', 'other@example.test')).rejects.toThrow('draft');
    await service.createAttempt({ quizId: 'draft' }, 'author', quiz.ownerEmail);
    expect(attempts.create).toHaveBeenCalledTimes(1);
  });
});
