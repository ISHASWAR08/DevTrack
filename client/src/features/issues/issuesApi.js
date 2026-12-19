import api from '../../lib/api';

// Query params are validated server-side (page, limit, search, status, category,
// priority, assignee, reporter, sortBy, order). Undefined values are dropped by Axios.
export async function listIssues(params = {}, config = {}) {
  const { data } = await api.get('/issues', { ...config, params });
  return { issues: data.issues, pagination: data.pagination };
}

export async function getAssignableUsers(config = {}) {
  const { data } = await api.get('/users/assignable', config);
  return data.users;
}