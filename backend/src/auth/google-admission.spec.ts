/// <reference types="jest" />
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('Google account and invite admission', () => {
  const session = {};
  const user = { _id: 'user', email: 'member@school.test', role: 'PUBLIC_USER', orgId: '', groupIds: [] as string[], save: jest.fn() };
  const org = { orgId: 'school-id', slug: 'school', name: 'School', allowedEmailDomain: 'school.test', maxSeats: 1 };
  const group = { _id: 'group-db-id', groupId: 'group', orgId: org.orgId };
  const users = {
    init: jest.fn(), findOne: jest.fn(), findOneAndUpdate: jest.fn(), exists: jest.fn(),
    findById: () => ({ session: () => ({ orFail: () => user }), orFail: () => user }),
    db: { transaction: (fn: (session: object) => Promise<void>) => fn(session) },
    countDocuments: jest.fn(),
  };
  const groups = { findOne: jest.fn(), updateOne: jest.fn() };
  const orgs = { findOneAndUpdate: jest.fn() };
  const service = new AuthService(users as never, orgs as never, groups as never, null!, new ConfigService(), null!, null!);
  const identity = { googleId: 'google-subject', email: user.email };

  beforeEach(() => {
    jest.clearAllMocks();
    Object.assign(user, { role: 'PUBLIC_USER', orgId: '', groupIds: [] });
    groups.findOne.mockReturnValue({ session: () => group });
    orgs.findOneAndUpdate.mockResolvedValue(org);
    users.countDocuments.mockReturnValue({ session: () => 0 });
    users.findOne.mockResolvedValue(null);
  });

  it('requires Google to attest email ownership on both token and redirect login', async () => {
    const ticket = { getPayload: () => ({ sub: 'subject', email: user.email, email_verified: false }) };
    const client = { verifyIdToken: jest.fn().mockResolvedValue(ticket),
      getToken: jest.fn().mockResolvedValue({ tokens: { id_token: 'token' } }), setCredentials: jest.fn() };
    const oauth = jest.spyOn(service as any, 'getGoogleOAuth2Client').mockReturnValue(client);
    try {
      await expect(service.handleGoogleTokenLogin({ credential: 'token' })).rejects.toThrow('verified email');
      await expect(service.handleGoogleCallback('code', {})).rejects.toThrow('verified email');
      expect(users.findOne).not.toHaveBeenCalled();
    } finally {
      oauth.mockRestore();
    }
  });

  it('binds password recovery to the verified account', () => {
    const controller = new AuthController(service);
    const response = { clearCookie: jest.fn() } as unknown as Response;
    expect(() => controller.ResetPassword({ user: { email: 'first@example.test' } }, {
      email: 'second@example.test', password: 'new-password',
    }, response)).toThrow('does not match');
  });

  it('requires an explicit link when a primary or confirmed email already exists', async () => {
    users.exists.mockResolvedValue(true);
    await expect(service['validateOrCreateGoogleUser'](identity)).rejects.toThrow('Sign in to your existing account');
    expect(users.findOne).toHaveBeenCalledWith({ googleId: identity.googleId });
    expect(users.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it('rejects a subject already owned by someone else', async () => {
    users.findOne.mockResolvedValue({ _id: 'other' });
    await expect(service['validateOrCreateGoogleUser']({ ...identity, linkUserId: 'user' })).rejects.toThrow('already linked');
    expect(users.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it('conditions an explicit link on the authenticated user, verified primary email and current subject', async () => {
    users.findOneAndUpdate.mockResolvedValue(null);
    await expect(service['validateOrCreateGoogleUser']({ ...identity, linkUserId: 'user' })).rejects.toThrow('verified email');
    expect(users.findOneAndUpdate).toHaveBeenCalledWith({
      _id: 'user', $or: [{ email: user.email }, { confirmedEmails: user.email }], verified: true, googleId: { $in: [null, identity.googleId] },
    }, { $set: { googleId: identity.googleId } }, { new: true });
  });

  it('applies the parent organization rules to an eligible group invitation', async () => {
    await service['enrollFromInvite']('user', [user.email], undefined, 'code');
    expect(groups.findOne).toHaveBeenCalledWith({ code: 'CODE', isLocked: { $ne: true }, requireApproval: { $ne: true } });
    expect(orgs.findOneAndUpdate).toHaveBeenCalledWith(expect.objectContaining({ status: 'ACTIVE' }), expect.anything(), { new: true, session });
    expect(user).toMatchObject({ role: 'ORG_STD', orgId: org.orgId, groupIds: ['group'] });
    expect(groups.updateOne).toHaveBeenCalled();
  });

  it.each(['wrong domain', 'full', 'inactive', 'different group org', 'already enrolled elsewhere'])(
    'leaves both memberships untouched for %s', async (reason) => {
      if (reason === 'full') users.countDocuments.mockReturnValue({ session: () => 1 });
      if (reason === 'inactive') orgs.findOneAndUpdate.mockResolvedValue(null);
      if (reason === 'different group org') orgs.findOneAndUpdate.mockResolvedValue({ ...org, orgId: 'other' });
      if (reason === 'already enrolled elsewhere') user.orgId = 'other';
      await service['enrollFromInvite']('user', [reason === 'wrong domain' ? 'user@other.test' : user.email], 'school', 'code');
      expect(groups.updateOne).not.toHaveBeenCalled();
      expect(user.save).not.toHaveBeenCalled();
    },
  );
});
