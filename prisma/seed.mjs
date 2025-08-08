import { PrismaClient, Language } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

async function main() {
  console.log('🧨 Clearing existing Post data...');

  await prisma.post.deleteMany();
  await prisma.$executeRawUnsafe(`ALTER SEQUENCE "Post_id_seq" RESTART WITH 1`);

  console.log('✅ Cleared. Start seeding posts...');

  const total = 10_000; // Total number of posts to create
  const batchSize = 1_000; // Number of posts to create in each batch

  const languages = Object.values(Language);
  const categories = ['Technology', 'Lifestyle', 'Education', 'Science', 'Finance', 'Sports'];
  const statuses = ['DRAFT', 'ACTIVE', 'REVIEW'];

  for (let i = 0; i < total; i += batchSize) {
    const batch = Array.from({ length: batchSize }, () => {
      const title = faker.lorem.sentence();
      const description = faker.lorem.sentences(2);
      const content = faker.lorem.paragraphs(10);
      const category = faker.helpers.arrayElement(categories);
      const tags = Array.from({ length: faker.number.int({ min: 1, max: 5 }) }, () => faker.word.words());
      const status = faker.helpers.arrayElement(statuses);
      const authorName = faker.person.fullName();
      const authorEmail = faker.internet.email();
      const viewCount = faker.number.int({ min: 0, max: 100000 });
      const likeCount = faker.number.int({ min: 0, max: viewCount });
      const source = faker.internet.url();
      const language = faker.helpers.arrayElement(languages);
      const publishedAt = faker.date.past();

      return {
        title,
        description,
        content,
        category,
        tags,
        status,
        authorName,
        authorEmail,
        viewCount,
        likeCount,
        source,
        language,
        publishedAt,
      };
    });

    await prisma.post.createMany({ data: batch });
    console.log(`✅ Inserted ${i + batchSize}/${total} records...`);
  }

  console.log('🎉 Done seeding posts!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
  })
  .finally(() => prisma.$disconnect());
