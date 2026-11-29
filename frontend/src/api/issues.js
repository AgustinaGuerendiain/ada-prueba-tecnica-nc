import http from "./http";

export async function getIssues(params = {}) {
  const { data } = await http.get("/api/issues", { params });

  return data;
}

export async function getAllIssues() {
  const firstPage = await getIssues({
    page: 0,
    size: 500,
  });

  const issues = [...firstPage.content];

  for (let page = 1; page < firstPage.totalPages; page++) {
    const data = await getIssues({
      page,
      size: firstPage.size,
    });

    issues.push(...data.content);
  }

  return issues;
}

export async function getIssueById(id) {
  const { data } = await http.get(`/api/issues/${id}`);

  return data;
}
