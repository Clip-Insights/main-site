export interface paths {
    "/api/plans/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Public plan catalogue: powers the pricing page and guest limit values. */
        get: operations["plans_retrieve"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/billing/catalog/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * @description Purchase metadata for the pricing page: which plans are buyable, their
         *     annual price, and the Paddle price ids. Plan limits come from /api/plans/.
         */
        get: operations["billing_catalog_retrieve"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        PlanListResponse: {
            plans: components["schemas"]["Plan"][];
        };
        /**
         * @description Output only. Every field is always emitted, so mark each one required: the OpenAPI
         *     document would otherwise inherit the model defaults as optional fields.
         */
        Plan: {
            /** @description Sync extension notes, screenshots, summaries and key points to the server */
            cloud_sync: boolean;
            /** Format: int64 */
            daily_chat_messages: number;
            /** Format: int64 */
            daily_summaries: number;
            description: string;
            /** Format: int64 */
            max_chat_query_chars: number;
            /** Format: int64 */
            max_file_size_mb: number;
            /** Format: int64 */
            max_note_chars: number;
            /** Format: int64 */
            max_notes_per_video: number;
            /** Format: int64 */
            max_screenshots_per_video: number;
            /** Format: double */
            monthly_price_usd: number;
            name: string;
            slug: string;
            /** Format: int64 */
            storage_limit_mb: number;
            /**
             * Format: int64
             * @description Max transcript tokens sent per AI request (video token limit)
             */
            transcript_token_budget: number;
        };
        BillingCatalogResponse: {
            catalog: components["schemas"]["CatalogEntry"][];
        };
        CatalogEntry: {
            /** Format: double */
            annual_price_usd: number;
            /** Format: double */
            monthly_price_usd: number;
            /** @description Empty until the plan is synced to Paddle; checkout is then unavailable. */
            paddle_price_id_annual: string;
            /** @description Empty until the plan is synced to Paddle; checkout is then unavailable. */
            paddle_price_id_monthly: string;
            plan_slug: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    plans_retrieve: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlanListResponse"];
                };
            };
        };
    };
    billing_catalog_retrieve: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BillingCatalogResponse"];
                };
            };
        };
    };
}
