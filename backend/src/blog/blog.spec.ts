import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request, { Response } from 'supertest';
import type { Server } from 'node:http';
import type { BlogPost } from './blog.schema';

import { UserSchema } from '../schemas/user.schema';
import { validationPipe } from '../common/pipes/validation.pipe';
import { BlogController } from './blog.controller';
import { BlogService } from './blog.service';
import { blogSchema } from './blog.schema';
import { migrateBlog } from './seed';

function result<T>(response: Response) {
  return (response.body as { data: T }).data;
}

// Pass BLOG_TEST_MONGO_URI to exercise Mongo indexes and atomic state transitions.
const uri = process.env.BLOG_TEST_MONGO_URI;
(uri ? describe : describe.skip)('blog publishing over HTTP', () => {
  const db = mongoose.createConnection();
  const posts = db.model('BlogPost', blogSchema);
  const users = db.model('User', UserSchema);
  const content = {
    title: 'Classroom notes',
    description: 'A classroom example.',
    body: 'Try it in pairs.',
  };
  let app: INestApplication;
  let author: string, other: string, admin: string;
  const http = () => request(app.getHttpServer() as Server);
  beforeAll(async () => {
    await db.openUri(uri!, {
      dbName: 'blog_test_' + new mongoose.Types.ObjectId().toHexString(),
    });
    const sessions = await Promise.all(
      (['PUBLIC_USER', 'ORG_ADMIN', 'SUPER_ADMIN'] as const).map(
        async (role) => {
          const u = await users.create({
            role,
            username: role,
            email: role + '@example.test',
          });
          return (
            'accessToken=' +
            jwt.sign({ userId: u._id.toHexString() }, 'blog-test')
          );
        },
      ),
    );
    [author, other, admin] = sessions;
    const module = await Test.createTestingModule({
      controllers: [BlogController],
      providers: [
        BlogService,
        {
          provide: ConfigService,
          useValue: new ConfigService({ JWT_ACCESS_SECRET: 'blog-test' }),
        },
        { provide: 'BLOG_MODEL', useValue: posts },
        { provide: 'USER_MODEL', useValue: users },
      ],
    }).compile();
    app = module.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(new validationPipe());
    await app.init();
  });
  afterAll(async () => {
    await app?.close();
    if (db.readyState === mongoose.ConnectionStates.connected)
      await db.dropDatabase();
    await db.close();
  });
  it('seeds once and preserves publication timestamps on a rerun', async () => {
    await migrateBlog(posts);
    const first = await posts.find().sort({ slug: 1 }).lean();
    await migrateBlog(posts);
    expect(first).toHaveLength(5);
    expect(await posts.find().sort({ slug: 1 }).lean()).toEqual(first);
  });
  it('enforces ownership and review transitions from creation through publication', async () => {
    const path = '/api/blog';
    await http()
      .get(path + '/mine')
      .expect(401);
    await http()
      .post(path + '/mine')
      .set('Cookie', author)
      .send({ ...content, status: 'published' })
      .expect(400);
    await http()
      .post(path + '/mine')
      .set('Cookie', author)
      .send({ ...content, title: '  ' })
      .expect(400);
    const created = await http()
      .post(path + '/mine')
      .set('Cookie', author)
      .send(content)
      .expect(201);
    const id = result<{ _id: string }>(created)._id;
    const draft = path + '/mine/' + id;
    const review = path + '/review/' + id;
    expect(
      result<BlogPost[]>(
        await http()
          .get(path + '/mine')
          .set('Cookie', other),
      ),
    ).toEqual([]);
    await http().patch(draft).set('Cookie', other).send(content).expect(404);
    await http()
      .post(draft + '/submit')
      .set('Cookie', other)
      .send(content)
      .expect(404);
    await http()
      .post(review + '/publish')
      .set('Cookie', admin)
      .expect(404);
    await http()
      .post(draft + '/submit')
      .set('Cookie', author)
      .send(content)
      .expect(201);
    await http().patch(draft).set('Cookie', author).send(content).expect(404);
    await http()
      .get(path + '/review')
      .set('Cookie', other)
      .expect(403);
    await http()
      .post(review + '/publish')
      .set('Cookie', author)
      .expect(403);
    await http()
      .post(review + '/return')
      .set('Cookie', admin)
      .send({ feedback: 'Add an example.' })
      .expect(201);
    await http()
      .get(path + '/posts/classroom-notes-' + id)
      .expect(404);
    expect(
      result<BlogPost[]>(
        await http()
          .get(path + '/mine')
          .set('Cookie', author),
      )[0].feedback,
    ).toBe('Add an example.');
    await http()
      .post(draft + '/submit')
      .set('Cookie', author)
      .send({ ...content, body: 'Example: compare two slopes.' })
      .expect(201);
    const publish = await http()
      .post(review + '/publish')
      .set('Cookie', admin)
      .expect(201);
    const article = await http()
      .get(path + '/posts/' + result<BlogPost>(publish).slug)
      .expect(200);
    expect(result<BlogPost>(article).body).toContain('compare two slopes');
    expect(result<BlogPost>(article)).not.toHaveProperty('feedback');
    expect(result<BlogPost>(article)).not.toHaveProperty('authorId');
    await http()
      .post(review + '/return')
      .set('Cookie', admin)
      .send({ feedback: 'Late review' })
      .expect(404);
  });
  it('keeps a submission private when another article uses the same title', async () => {
    await migrateBlog(posts);
    const draft = {
      ...content,
      title: 'HOW TO TURN A PDF INTO A QUIZ',
      description: 'A different description.',
    };
    const created = await http()
      .post('/api/blog/mine')
      .set('Cookie', author)
      .send(draft)
      .expect(201);
    const id = result<{ _id: string }>(created)._id;
    await http()
      .post('/api/blog/mine/' + id + '/submit')
      .set('Cookie', author)
      .send(draft)
      .expect(201);
    await http()
      .post('/api/blog/review/' + id + '/publish')
      .set('Cookie', admin)
      .expect(409);
    expect(await posts.findById(id).distinct('status')).toEqual(['submitted']);
    const published = result<BlogPost[]>(
      await http().get('/api/blog/posts').expect(200),
    );
    expect(published.map((post) => post.description)).not.toContain(
      draft.description,
    );
  });
});
