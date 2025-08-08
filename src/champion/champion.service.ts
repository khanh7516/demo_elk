import { LoggerService } from "@nestjs/common";
import axios from "axios";

const ELASTICSEARCH_URL = process.env.ELASTICSEARCH_URL;
const INDEX_NAME = 'champions';

// Thời gian timeout mặc định (ms)
const DEFAULT_TIMEOUT = 3000;

export class ChampionService {
    constructor(
        private readonly logger: LoggerService
    ) {}

    async filterChampsUsingES(name: string) {
        const must: any[] = [];

        if (name) {
            must.push({
                bool: {
                    should: [
                        {
                            match: {
                                name: {
                                    query: name,
                                    operator: 'and',
                                    fuzziness: 'auto',
                                },
                            },
                        },
                        {
                            wildcard: {
                                "name.keyword": {
                                    value: `*${name.toLowerCase()}*`,
                                    case_insensitive: true,
                                },
                            },
                        },
                    ],
                    minimum_should_match: 1,
                },
            });
        }

        const query = {
            query: {
                bool: { must }
            },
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
        } catch (error) {
            if (axios.isAxiosError(error) && error.code === 'ECONNABORTED') {
                throw new Error('Elasticsearch query timeout');
            }
            this.logger.error('Elasticsearch error:', error?.response?.data || error.message);
            throw new Error('Failed to query Elasticsearch');
        }
    }

    async autocompleteTitle(name: string) {
        const query = {
            query: {
                bool: {
                    should: [
                        {
                            match: {
                                name: {
                                    query: name,
                                    fuzziness: "auto"
                                }
                            }
                        }
                    ],
                    minimum_should_match: 1
                }
            },
            _source: ["name"],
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

        return (response.data.hits.hits || []).map((hit: any) => hit._source.name);
    }
}