import axios from "axios";

export class JiraClient {
  private auth: string;
  private host: string;

  constructor() {
    const { JIRA_EMAIL, JIRA_TOKEN, JIRA_HOST } = process.env;
    if (!JIRA_EMAIL || !JIRA_TOKEN || !JIRA_HOST) {
      throw new Error("Missing Jira configuration in .env");
    }
    this.auth = Buffer.from(`${JIRA_EMAIL}:${JIRA_TOKEN}`).toString("base64");
    this.host = JIRA_HOST;
  }

  async getIssue(issueId: string) {
    const url = `https://${this.host}/rest/api/3/issue/${issueId}`;
    const response = await axios.get(url, {
      headers: { Authorization: `Basic ${this.auth}` },
    });

    const fields = response.data.fields;
    return {
      summary: fields.summary,
      // Jira lưu description dưới dạng ADF (Atlassian Document Format)
      description:
        fields.description?.content?.[0]?.content?.[0]?.text ||
        "No description",
      criteria: fields.customfield_10001 || "No AC found", // Thay ID đúng của AC field nhà bạn
    };
  }
}
