/**
 * Client-side search over /api/search.json — shared by the header search
 * (layout/Search) and the /search/ results page. The index is fetched once
 * per page, on first use.
 */
export interface SearchItem {
	name: string;
	url: string;
	type: 'slot' | 'casino';
	provider?: string;
}

let index: Promise<SearchItem[]> | undefined;

export const loadSearch = () =>
	(index ??= fetch('/api/search.json')
		.then((r) => r.json())
		.then((d) => [...d.slots, ...d.casinos] as SearchItem[])
		.catch((e) => {
			index = undefined; // let the next keystroke retry
			throw e;
		}));

/** Name match, or provider match for slots. `perType` caps each result type. */
export function findMatches(items: SearchItem[], query: string, perType = Infinity) {
	const term = query.toLowerCase().trim();
	const hits = items.filter((i) => i.name.toLowerCase().includes(term) || i.provider?.toLowerCase().includes(term));
	return (['slot', 'casino'] as const).flatMap((type) => hits.filter((i) => i.type === type).slice(0, perType));
}

export const subtitle = (item: SearchItem) => (item.type === 'slot' ? `${item.provider} • Slot` : 'Casino');
