import { InferSchemaType, Schema } from 'mongoose';

export const blogSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    body: { type: String, required: true },
    coverImage: String,
    authorId: String,
    author: { type: String, required: true },
    slug: { type: String, unique: true, sparse: true },
    status: {
      type: String,
      enum: ['draft', 'submitted', 'returned', 'published'],
      required: true,
    },
    feedback: String,
    publishedAt: Date,
  },
  { timestamps: true },
);
blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ authorId: 1, updatedAt: -1 });
for (const field of ['title', 'description']) {
  blogSchema.index(
    { [field]: 1 },
    {
      unique: true,
      partialFilterExpression: { status: 'published' },
      collation: { locale: 'en', strength: 2 },
    },
  );
}
export type BlogPost = InferSchemaType<typeof blogSchema>;
