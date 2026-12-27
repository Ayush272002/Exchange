import { type MarketId, markets } from "./markets";

const slug = (id: MarketId) => id.toLowerCase();

export const tradePath = (id: MarketId) => `/trade/${slug(id)}`;

export const DEFAULT_TRADE_PATH = tradePath(markets[0].id);

export const marketSlugs = markets.map(({ id }) => slug(id));

export const marketFromSlug = (value: string) =>
  markets.find(({ id }) => slug(id) === value);
