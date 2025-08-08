import { Injectable } from '@nestjs/common';
import { FilterPostDto } from './dto/filter-post.dto';
import axios from 'axios';
import { LoggerService } from 'src/logger/logger.service';
import { PrismaService } from 'src/prisma/prisma.service';

const ELASTICSEARCH_URL = process.env.ELASTICSEARCH_URL;
const INDEX_NAME = 'posts';

// Thời gian timeout mặc định (ms)
const DEFAULT_TIMEOUT = 3000;

@Injectable()
export class PostService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly logger: LoggerService
    ) {}

    async filterPosts(filter: FilterPostDto) {
        const {
            title,
            category,
            tags,
            status,
            authorName,
            lang,
            viewMin,
            viewMax,
            createdFrom,
            createdTo,
            sortBy,
            sortOrder,
            offset,
            limit,
        } = filter;

        const queryPromise = this.prisma.post.findMany({
            where: {
                ...(title && { title: { contains: title, mode: 'insensitive' } }),
                ...(category && { category }),
                ...(tags && tags.length > 0 && { tags: { hasSome: tags } }),
                ...(status && { status }),
                ...(authorName && { authorName: { contains: authorName, mode: 'insensitive' } }),
                ...(lang && { language: { in: Array.isArray(lang) ? lang : [lang] } }),
                ...((viewMin !== undefined || viewMax !== undefined)
                    ? {
                        viewCount: {
                            ...(viewMin !== undefined ? { gte: viewMin } : {}),
                            ...(viewMax !== undefined ? { lte: viewMax } : {}),
                        },
                    }
                    : {}),
                ...((createdFrom || createdTo)
                    ? {
                        createdAt: {
                            ...(createdFrom ? { gte: new Date(createdFrom) } : {}),
                            ...(createdTo ? { lte: new Date(createdTo) } : {}),
                        },
                    }
                    : {}),
            },
            orderBy: sortBy ? { [sortBy]: sortOrder ?? 'desc' } : { createdAt: 'desc' },
            skip: offset,
            take: limit,
        });

        try {
            return await Promise.race([
                queryPromise,
                new Promise((_, reject) => setTimeout(() => reject(new Error('Database query timeout')), DEFAULT_TIMEOUT)),
            ]);
        } catch (error) {
            this.logger.error('Prisma error:', error);
            throw new Error(error.message || 'Failed to query database');
        }
    }


    async filterPostsUsingES(filter: FilterPostDto) {
        const {
            title,
            category,
            tags,
            status,
            authorName,
            lang,
            viewMin,
            viewMax,
            createdFrom,
            createdTo,
            sortBy,
            sortOrder,
            offset,
            limit,
        } = filter;

        const must: any[] = [];

        if (title) {
            must.push({
            bool: {
                should: [
                {
                    match: {
                    title: {
                        query: title,
                        operator: 'and',
                        fuzziness: 'auto',
                    },
                    },
                },
                {
                    wildcard: {
                    "title.keyword": {
                        value: `*${title.toLowerCase()}*`,
                        case_insensitive: true,
                    },
                    },
                },
                ],
                minimum_should_match: 1,
            },
            });
        }

        if (category) must.push({ term: { category } });
        if (tags && tags.length > 0) {
            must.push({
                terms: { tags }
            });
        }
        if (status) must.push({ term: { status } });
        if (authorName) must.push({ match_phrase: { authorName } });
        if (lang) must.push({ terms: { language: Array.isArray(lang) ? lang : [lang] } });

        if (viewMin !== undefined || viewMax !== undefined) {
            const range: any = {};
            if (viewMin !== undefined) range.gte = viewMin;
            if (viewMax !== undefined) range.lte = viewMax;
            must.push({ range: { viewCount: range } });
        }

        if (createdFrom || createdTo) {
            const range: any = {};
            if (createdFrom) range.gte = createdFrom;
            if (createdTo) range.lte = createdTo;
            must.push({ range: { createdAt: range } });
        }

        const sort = sortBy
            ? [{ [sortBy]: { order: sortOrder ?? 'desc' } }]
            : [{ createdAt: { order: 'desc' } }];

        const query = {
            query: {
                bool: { must },
            },
            sort,
            from: offset,
            size: limit,
        };

        try {
            const response = await axios.post(
                `${ELASTICSEARCH_URL}/${INDEX_NAME}/_search`,
                query,
                {
                    headers: { 'Content-Type': 'application/json' },
                    timeout: DEFAULT_TIMEOUT, // timeout in ms
                }
            );

            const result = response.data as {
                hits: { hits: Array<{ _id: string; _source: any }> };
            };

            return result.hits.hits.map((hit) => ({
                id: hit._id,
                ...hit._source,
            }));
        } catch (error: any) {
            if (axios.isAxiosError(error) && error.code === 'ECONNABORTED') {
                throw new Error('Elasticsearch query timeout');
            }
            this.logger.error('Elasticsearch error:', error?.response?.data || error.message);
            throw new Error('Failed to query Elasticsearch');
        }
    }

    async autocompleteTitle(title: string): Promise<string[]> {
        const query = {
            query: {
                bool: {
                    should: [
                        {
                            match: {
                                title: {
                                    query: title,
                                    fuzziness: "auto"
                                }
                            }
                        },
                        {
                            wildcard: {
                                "title.keyword": {
                                    value: `*${title.toLowerCase()}*`,
                                    case_insensitive: true
                                }
                            }
                        }
                    ],
                    minimum_should_match: 1
                }
            },
            _source: ["title"],
            size: 10,
        };

        const response = await axios.post(
            `${ELASTICSEARCH_URL}/${INDEX_NAME}/_search`,
            query,
            {
                headers: { 'Content-Type': 'application/json' },
                timeout: DEFAULT_TIMEOUT,
            }
        );

        return (response.data.hits.hits || []).map((hit) => hit._source.title);
    }

}