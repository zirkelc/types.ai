/**
 * Model data as the generator writes it. This is a subset of the models.dev v2 model
 * schema: the fields that are true for the model itself, its capabilities and its prices.
 * Benchmarks and links are not included.
 */
export type ReasoningEffortValue =
  | 'none'
  | 'minimal'
  | 'low'
  | 'medium'
  | 'high'
  | 'xhigh'
  | 'max'
  | 'default'
  | (string & {});

export type ReasoningDefault =
  | { readonly type: 'toggle'; readonly value: boolean }
  | { readonly type: 'effort'; readonly value: ReasoningEffortValue }
  | { readonly type: 'budget'; readonly value: number };

export type ReasoningCapability =
  | { readonly supported: false }
  | {
      readonly supported: true;
      readonly default?: ReasoningDefault;
      readonly toggle?: boolean;
      readonly effort?: ReadonlyArray<ReasoningEffortValue>;
      readonly budget?: { readonly min?: number; readonly max?: number };
    };

export type CacheCapability =
  | false
  | {
      readonly implicit?:
        | true
        | { readonly ttl?: ReadonlyArray<string>; readonly min_tokens?: number };
      readonly explicit?:
        | true
        | {
            readonly ttl?: ReadonlyArray<string>;
            readonly max_breakpoints?: number;
            readonly targets?: ReadonlyArray<string>;
            readonly min_tokens?: number;
          };
    };

export type Capabilities = {
  readonly tools: { readonly supported: boolean };
  readonly reasoning: ReasoningCapability;
  readonly cache?: CacheCapability;
  readonly structured_output?: boolean;
  readonly temperature?: boolean;
  readonly top_p?: boolean;
  readonly top_k?: boolean;
  readonly system_updates?: boolean;
  readonly effort_updates?: boolean;
  readonly store?: boolean;
  readonly stream_usage?: boolean;
  readonly prompt_cache_key?: boolean;
  readonly service_tier?: ReadonlyArray<string>;
};

export type ApiEntry = {
  readonly sdk?: { readonly aisdk?: string };
  /** Values that replace the model's top-level capabilities on this API. */
  readonly capabilities?: { readonly [key: string]: unknown };
};

/**
 * A condition of a price override or a multiplier, for example `{ context: { gt: 200000 } }` or
 * `{ service_tier: { equals: 'flex' } }`. All conditions of one object must be true.
 */
export type CostCondition = {
  readonly context?: {
    readonly gt?: number;
    readonly gte?: number;
    readonly lt?: number;
    readonly lte?: number;
  };
  readonly service_tier?: { readonly equals: string };
  readonly region?: { readonly equals: string };
  /** ISO dates, for example `2027-01-01`. */
  readonly date?: {
    readonly gt?: string;
    readonly gte?: string;
    readonly lt?: string;
    readonly lte?: string;
  };
  readonly not?: CostCondition;
};

/** Cache prices. `write` has one price per cache TTL, for example `5m` or `1h`. */
export type CacheCost = {
  readonly read?: number;
  readonly write?: { readonly [ttl: string]: number };
  readonly storage?: number;
};

/**
 * The price of one direction of one modality, in USD per 1M tokens. A `unit` (for example
 * `minute`) replaces the tokens. An override replaces the price when its condition is true.
 */
export type Price = {
  readonly price: number;
  readonly unit?: string;
  readonly cache?: CacheCost;
  readonly overrides?: ReadonlyArray<{
    readonly when: CostCondition;
    readonly price?: number;
    readonly cache?: CacheCost;
  }>;
};

export type ModalityCost = { readonly input?: Price; readonly output?: Price };

/** A factor for the prices: one number for all prices, or a number per modality or price. */
export type PriceFactor = number | { readonly price?: number; readonly cache?: CacheCost };

export type CostFactor =
  | number
  | {
      readonly [modality: string]:
        | number
        | { readonly input?: PriceFactor; readonly output?: PriceFactor };
    };

/** The prices of a model in USD, from models.dev. */
export type Cost = {
  readonly text?: ModalityCost;
  readonly audio?: ModalityCost;
  readonly image?: ModalityCost;
  readonly video?: ModalityCost;
  /** The price of web search in USD. models.dev does not give the unit. */
  readonly web_search?: { readonly price: number };
  /** Factors for the prices when a condition is true, for example a service tier or a region. */
  readonly multipliers?: ReadonlyArray<{
    readonly when: CostCondition;
    readonly factor: CostFactor;
  }>;
};

export type Model = {
  readonly id: string;
  readonly name: string;
  readonly type: string;
  readonly family?: string;
  readonly status?: 'alpha' | 'beta' | 'deprecated';
  readonly knowledge?: string;
  readonly release_date: string;
  readonly last_updated?: string;
  readonly deprecation_date?: string;
  readonly open_weights?: boolean;
  readonly modalities: {
    readonly input: ReadonlyArray<string>;
    readonly output: ReadonlyArray<string>;
  };
  readonly limit?: {
    readonly context?: number;
    readonly input?: number;
    readonly output?: number;
  };
  readonly capabilities: Capabilities;
  readonly cost?: Cost;
  readonly api: { readonly [protocol: string]: ApiEntry };
};

export type Models = { readonly [modelId: string]: Model };
