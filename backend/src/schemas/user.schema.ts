import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

export class UserSettings {
  @Prop({ default: true })
  starfieldMotion!: boolean;

  @Prop({ default: false })
  highContrast!: boolean;

  @Prop({ default: true })
  kioskAutoLock!: boolean;

  @Prop({ default: true })
  liveArenaInvites!: boolean;

  @Prop({ default: true })
  leaderboardSurgeAlerts!: boolean;

  @Prop({ default: true })
  weeklyDigest!: boolean;
}

@Schema()
export class User {
  // @Prop()
  // _id?: string;

  @Prop({ unique: true, required: true })
  username!: string;

  @Prop({ default: '' })
  fullName!: string;

  @Prop({ unique: true, required: true })
  email!: string;

  @Prop({ type: [String], default: [] })
  emails!: string[];

  @Prop({ type: [String], default: [] })
  confirmedEmails!: string[];

  @Prop({ type: String, select: false })
  emailLinkDigest?: string;

  @Prop({ type: Date, select: false })
  emailLinkExpiresAt?: Date;

  @Prop({ default: '' })
  password!: string;

  @Prop({ type: String, default: null })
  googleId?: string | null;

  @Prop({ type: String })
  pendingOrgInvite?: string;

  @Prop({ type: String })
  pendingGroupInvite?: string;

  @Prop({ default: false })
  verified!: boolean;

  @Prop({ default: '' })
  profilePicture!: string;

  @Prop({ default: '' })
  institution!: string;

  @Prop({ default: '' })
  bio!: string;

  @Prop({ type: Number, required: false, default: undefined })
  mobileNo?: number;

  @Prop({ default: '' })
  phoneNumber!: string;

  @Prop({ default: '' })
  address!: string;

  @Prop({ default: null })
  dateOfBirth!: Date;

  @Prop({ default: 0 })
  averageScore!: number;

  @Prop({ default: 0 })
  quizAttempted!: number;

  @Prop({ default: 0 })
  xp!: number;

  @Prop({ default: null })
  verificationId!: string;

  @Prop({ default: null })
  verificationIdExpiry!: Date;

  @Prop({ default: '' })
  refreshToken!: string;

  @Prop({ type: String, default: null, index: true })
  orgId?: string | null;

  @Prop({ type: String, default: null, index: true })
  orgSlug?: string | null;

  @Prop({
    type: String,
    enum: ['PUBLIC_USER', 'SUPER_ADMIN', 'ORG_ADMIN', 'ORG_PARTNER', 'ORG_STD'],
    default: 'PUBLIC_USER',
  })
  role!: 'PUBLIC_USER' | 'SUPER_ADMIN' | 'ORG_ADMIN' | 'ORG_PARTNER' | 'ORG_STD';

  @Prop({ type: [String], default: [] })
  groupIds!: string[];

  @Prop({
    type: {
      starfieldMotion: { type: Boolean, default: true },
      highContrast: { type: Boolean, default: false },
      kioskAutoLock: { type: Boolean, default: true },
      liveArenaInvites: { type: Boolean, default: true },
      leaderboardSurgeAlerts: { type: Boolean, default: true },
      weeklyDigest: { type: Boolean, default: true },
    },
    default: {
      starfieldMotion: true,
      highContrast: false,
      kioskAutoLock: true,
      liveArenaInvites: true,
      leaderboardSurgeAlerts: true,
      weeklyDigest: true,
    },
    _id: false,
  })
  settings!: UserSettings;
}

export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.index({ googleId: 1 }, {
  name: 'unique_google_subject', unique: true, partialFilterExpression: { googleId: { $type: 'string' } },
});

UserSchema.index({ confirmedEmails: 1 }, {
  unique: true, partialFilterExpression: { 'confirmedEmails.0': { $exists: true } },
});

export function accountEmails(user: Pick<User, 'email' | 'confirmedEmails'>): string[] {
  return [...new Set([user.email, ...(user.confirmedEmails || [])])];
}
