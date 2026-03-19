import * as dotenv from "dotenv";
import { JiraClient } from "./clients/jiraClients";
import { GherkinGenerator } from "./generators/gherkin_generator";
import * as fs from "fs";

dotenv.config();

async function main() {
  // Lấy Issue ID từ tham số dòng lệnh (e.g., npx ts-node jira-to-gherkin KAN-1)
  const issueId = process.argv[2];

  if (!issueId) {
    console.error("❌ Please provide a Jira Issue ID (e.g., ACT-123)");
    process.exit(1);
  }

  const jira = new JiraClient();
  const generator = new GherkinGenerator();

  try {
    console.log(`🔍 Fetching Jira ticket: ${issueId}...`);
    const ticket = await jira.getIssue(issueId);

    console.log(`🤖 Generating Gherkin using Gemini...`);
    const gherkin = await generator.generateAndSave(ticket, issueId);

    // Lưu ra file .feature
    // const fileName = `./tests/features/${issueId}.feature`;
    // if (!fs.existsSync("./tests/features")) {
    //   fs.mkdirSync("./tests/features", { recursive: true });
    // }

    // fs.writeFileSync(fileName, gherkin);
    // console.log(`✅ Success! Gherkin saved to: ${fileName}`);
    console.log("\n--- Preview ---\n", gherkin);
  } catch (error: any) {
    console.error("💥 Error:", error.message);
  }
}

main();
