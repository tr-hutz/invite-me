export function tenantScope(tenantId: number, relation = 'event') {
  return {
    [relation]: {
      tenantId
    },
  };
}