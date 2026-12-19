import api from '../../lib/api';

// Query params are validated server-side (page, limit, search, status, category,
// priority, assignee, reporter, sortBy, order). Undefined values are dropped by Axios.
export async function listIssues(params = {}) {
  const { data } = await api.get('/issues', { params });
  return { issues: data.issues, pagination: data.pagination };
}