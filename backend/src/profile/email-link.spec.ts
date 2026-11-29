/// <reference types="jest" />
import { createHash } from 'crypto';
import { ProfileService } from './profile.service';
import { accountEmails } from '../schemas/user.schema';

describe('secondary email verification', () => {
  const users = { exists: jest.fn(), updateOne: jest.fn(), findOneAndUpdate: jest.fn() };
  const mail = { sendVerificationEmail: jest.fn() };
  const service = new ProfileService(users as never, null!, null!, null!, mail as never);
  const email = 'alias@example.test';

  it('shows only the primary address and confirmed aliases on a legacy profile', () => {
    const legacy = { email: 'original@example.test', emails: [email], confirmedEmails: [] };
    expect(accountEmails(legacy)).toEqual([legacy.email]);
  });

  it('binds the emailed challenge to the user and address and consumes it atomically', async () => {
    users.updateOne.mockResolvedValue({ matchedCount: 1 });
    mail.sendVerificationEmail.mockResolvedValue({ error: null });
    await service.requestEmailLink('user', email);
    const code = mail.sendVerificationEmail.mock.calls[0][1];
    const digest = createHash('sha256').update(`user:${email}:${code}`).digest('hex');
    expect(users.updateOne.mock.calls[0][1].$set.emailLinkDigest).toBe(digest);
    users.exists.mockResolvedValue(false);
    users.findOneAndUpdate.mockResolvedValueOnce({ email: 'original@example.test', confirmedEmails: [email] }).mockResolvedValueOnce(null);
    const result = await service.linkEmail('user', email, code);
    expect(result.data.emails).toContain(email);
    expect(users.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: 'user', emailLinkDigest: digest, emailLinkExpiresAt: { $gt: expect.any(Date) } },
      expect.objectContaining({ $unset: { emailLinkDigest: 1, emailLinkExpiresAt: 1 } }), { new: true },
    );
    await expect(service.linkEmail('user', email, code)).rejects.toThrow('invalid or expired');
  });
});
