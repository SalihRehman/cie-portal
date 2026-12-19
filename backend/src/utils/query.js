export const pageParams = (q) => {
  const page = Math.max(1, parseInt(q.page, 10) || 1);
  const size = Math.min(100, Math.max(1, parseInt(q.size, 10) || 20));
  return { page, size, offset: (page - 1) * size };
};

export const orderBy = (q, allowed, fallback) => {
  const key = allowed.includes(q.sort) ? q.sort : fallback;
  return `${key} ${q.dir === 'asc' ? 'ASC' : 'DESC'}, id DESC`;
};

export const like = (v) => `%${String(v).replace(/[\\%_]/g, '\\$&')}%`;

export const paged = (rows, total, { page, size }) => ({ data: rows, page, size, total });

export const createFilter = () => {
  const args = [];
  const parts = [];
  return {
    args,
    add(cond, value) {
      args.push(value);
      parts.push(cond.replaceAll('?', `$${args.length}`));
    },
    sql: () => (parts.length ? `WHERE ${parts.join(' AND ')}` : ''),
  };
};