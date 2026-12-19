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

export async function getIssue(id, config = {}) {
  const { data } = await api.get(`/issues/${id}`, config);
  return data.issue;
}

export async function createIssue(payload) {
  const { data } = await api.post('/issues', payload);
  return data.issue;
}

export async function updateIssue(id, payload) {
  const { data } = await api.patch(`/issues/${id}`, payload);
  return data.issue;
}

export async function deleteIssue(id) {
  const { data } = await api.delete(`/issues/${id}`);
  return data;
}