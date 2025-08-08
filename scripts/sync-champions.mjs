import { PrismaClient } from '@prisma/client';
import fetch from 'node-fetch';

const prisma = new PrismaClient();

const ELASTICSEARCH_URL = 'http://demo_es_elasticsearch:9200';
const INDEX_NAME = 'champions';

const BATCH_SIZE = 1000;

async function syncChampionsToElasticsearch() {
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
          analysis: {
            filter: {
              edge_ngram_filter: {
                type: 'edge_ngram',
                min_gram: 1,
                max_gram: 20
              }
            },
            analyzer: {
              autocomplete_index: {
                type: 'custom',
                tokenizer: 'standard',
                filter: ['lowercase', 'edge_ngram_filter']
              },
              autocomplete_search: {
                type: 'custom',
                tokenizer: 'standard',
                filter: ['lowercase']
              }
            }
          }
        },
      mappings: {
        properties: {
          id_champion:        { type: 'integer' },
          name: {
            type: 'text',
            analyzer: 'autocomplete_index',
            search_analyzer: 'autocomplete_search'
          },
          apiname:            { type: 'keyword' },
          nickname:           { type: 'text' },
          difficulty:         { type: 'integer' },
          herotype:           { type: 'keyword' },
          alttype:            { type: 'keyword' },
          resource:           { type: 'keyword' },
          rangetype:          { type: 'keyword' },
          date:               { type: 'date' },
          patch:              { type: 'keyword' },
          changes:            { type: 'text' },
          role:               { type: 'keyword' },
          client_positions:   { type: 'keyword' },
          external_positions: { type: 'keyword' },
          damage:             { type: 'integer' },
          toughness:          { type: 'integer' },
          control:            { type: 'integer' },
          mobility:           { type: 'integer' },
          utility:            { type: 'integer' },
          style:              { type: 'integer' },
          adaptivetype:       { type: 'keyword' },
        }
      }
    }),
  });

  console.log('📤 Syncing data from DB to Elasticsearch...');

  const total = await prisma.champion.count();
  for (let skip = 0; skip < total; skip += BATCH_SIZE) {
    const champions = await prisma.champion.findMany({
      skip,
      take: BATCH_SIZE,
    });

    if (champions.length === 0) break;

    const body = champions.flatMap((champ) => [
      { index: { _index: INDEX_NAME, _id: champ.id } },
      {
        id_champion:        champ.id_champion,
        name:               champ.name,
        apiname:            champ.apiname,
        nickname:           champ.nickname,
        difficulty:         champ.difficulty,
        herotype:           champ.herotype,
        alttype:            champ.alttype,
        resource:           champ.resource,
        rangetype:          champ.rangetype,
        date:               champ.date,
        patch:              champ.patch,
        changes:            champ.changes,
        role:               champ.role,
        client_positions:   champ.client_positions,
        external_positions: champ.external_positions,
        damage:             champ.damage,
        toughness:          champ.toughness,
        control:            champ.control,
        mobility:           champ.mobility,
        utility:            champ.utility,
        style:              champ.style,
        adaptivetype:       champ.adaptivetype,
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
      console.log(`✅ Synced ${skip + champions.length}/${total}`);
    }
  }

  console.log('🎉 Champion sync completed!');
}

syncChampionsToElasticsearch()
  .catch((err) => {
    console.error('❌ Error during sync:', err);
  })
  .finally(() => prisma.$disconnect());
