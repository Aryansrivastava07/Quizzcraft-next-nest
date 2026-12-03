import mongoose from 'mongoose';
import { blogSchema } from './blog.schema';
import { migrateBlog } from './seed';

async function main() {
  if (!process.env.MONGO_URI)
    throw new Error('Set MONGO_URI to the target database');
  await mongoose.connect(process.env.MONGO_URI);
  try {
    await migrateBlog(mongoose.model('BlogPost', blogSchema));
    console.log('Blog indexes and seed articles are ready.');
  } finally {
    await mongoose.disconnect();
  }
}
void main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
