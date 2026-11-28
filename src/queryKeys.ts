export const apiQueryKeys = {
  pokemon: {
    all: ['pokemon'] as const,
    list: (offset: number, limit: number) => ['pokemon', 'list', offset, limit] as const,
    infiniteList: (startId: number, endId: number) =>
      ['pokemon', 'infiniteList', startId, endId] as const,
    detail: (id: number) => ['pokemon', 'detail', id] as const,
    index: ['pokemon', 'index'] as const,
  },
};
