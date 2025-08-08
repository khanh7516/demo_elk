import { PrismaClient } from '@prisma/client';
import fetch from 'node-fetch';

const prisma = new PrismaClient();

const ELASTICSEARCH_URL = 'http://demo_es_elasticsearch:9200';
const INDEX_NAME = 'posts';

const BATCH_SIZE = 1000;

async function syncToElasticsearch() {
  console.log('🧨 Clearing existing Elasticsearch index...');
  await fetch(`${ELASTICSEARCH_URL}/${INDEX_NAME}`, { method: 'DELETE' });

  console.log('✅ Creating new index...');
  await fetch(`${ELASTICSEARCH_URL}/${INDEX_NAME}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      settings: {
        number_of_shards: 1,
        number_of_replicas: 0,
      },
      mappings: {
        properties: {
          createdAt:   { type: 'date' },
          updatedAt:   { type: 'date' },
          publishedAt: { type: 'date' },
          tags:        { type: 'keyword' },
          status:      { type: 'keyword' },
          language:    { type: 'keyword' },
        },
      }
    }),
  });

  console.log('📤 Syncing data from DB to Elasticsearch...');

  const total = await prisma.post.count();
  for (let skip = 0; skip < total; skip += BATCH_SIZE) {
    const posts = await prisma.post.findMany({
      skip,
      take: BATCH_SIZE,
    });

    if (posts.length === 0) break;

    const body = posts.flatMap((post) => [
      { index: { _index: INDEX_NAME, _id: post.id } },
      {
        title: post.title,
        description: post.description,
        content: post.content,
        category: post.category,
        tags: post.tags,
        status: post.status,
        authorName: post.authorName,
        authorEmail: post.authorEmail,
        viewCount: post.viewCount,
        likeCount: post.likeCount,
        source: post.source,
        language: post.language,
        publishedAt: post.publishedAt,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt, 
      },
    ]);

    const res = await fetch(`${ELASTICSEARCH_URL}/_bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-ndjson' },
      body: body.map((line) => JSON.stringify(line)).join('\n') + '\n',
    });

    const result = await res.json();

    if (result.errors) {
      console.error('❌ Bulk insert errors:', result.items);
    } else {
      console.log(`✅ Synced ${skip + posts.length}/${total}`);
    }
  }

  console.log('🎉 Sync completed!');
}

syncToElasticsearch()
  .catch((err) => {
    console.error('❌ Error during sync:', err);
  })
  .finally(() => prisma.$disconnect());
