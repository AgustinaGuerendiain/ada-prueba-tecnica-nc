import http from "./http";

// listado filtrado y paginado de NC
export async function getIssues(params = {}) {
  const { data } = await http.get("/api/issues", { params });

  return data;
}

// indicadores del dashboard
export async function getIssueSummary(params = {}) {
  const { data } = await http.get("/api/issues/summary", { params });

  return data;
}

// el detalle de una NC
export async function getIssueById(id) {
  const { data } = await http.get(`/api/issues/${id}`);

  return data;
}
