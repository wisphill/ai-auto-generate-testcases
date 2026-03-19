import OpenAI from "openai";
import * as fs from "fs";
import * as path from "path";

interface JiraTicket {
  summary: string;
  description: string;
  criteria: string;
}

export class GherkinGenerator {
  private client: OpenAI;
  private defaultModel: string;

  constructor(apiKey?: string, baseURL?: string) {
    this.client = new OpenAI({
      apiKey: apiKey ?? process.env.OPENAI_API_KEY,
      baseURL: baseURL ?? process.env.OPENAI_BASE_URL?.replace(/\/$/, ""),
    });
    this.defaultModel = process.env.OPENAI_MODEL ?? "gemini-2.0-flash";
  }

  /**
   * Chuyển đổi Jira Ticket thành nội dung Gherkin và lưu vào thư mục outputs
   */
  async generateAndSave(
    ticket: JiraTicket,
    ticketKey: string,
  ): Promise<string> {
    const gherkinContent = await this.generate(ticket);
    const filePath = this.saveToFile(gherkinContent, ticketKey);
    return filePath;
  }

  async generate(ticket: JiraTicket): Promise<string> {
    const prompt = this.buildPrompt(ticket);

    try {
      const response = await this.client.chat.completions.create({
        model: this.defaultModel,
        messages: [
          {
            role: "system",
            content:
              "You are an expert QA Automation Engineer specializing in BDD and Visual Regression Testing.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.2,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) throw new Error("AI returned an empty response.");

      return this.cleanResponse(content);
    } catch (error) {
      console.error("Failed to generate Gherkin:", error);
      throw error;
    }
  }

  private saveToFile(content: string, ticketKey: string): string {
    const outputDir = path.join(process.cwd(), "outputs");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    const now = new Date();
    const timestamp = now
      .toISOString()
      .replace(/[-T:]/g, "") // Xóa dấu gạch ngang, T, và dấu hai chấm
      .split(".")[0] // Lấy phần trước dấu phẩy mili giây
      .slice(0, 14); // Lấy YYYYMMDDHHMMSS

    // 3. Tạo tên file: KAN-1_20240520_143005.feature
    const fileName = `${ticketKey}_${timestamp}.feature`;
    const filePath = path.join(outputDir, fileName);
    console.log(`????????`);
    console.log(fileName);
    console.log(outputDir);
    console.log(filePath);

    // 4. Ghi file
    fs.writeFileSync(filePath, content, "utf8");
    console.log(`✅ Gherkin saved to: ${filePath}`);

    return filePath;
  }

  private buildPrompt(ticket: JiraTicket): string {
    return `
      Task: Convert the following Jira Ticket into a Gherkin .feature file.

      Jira Details:
      - Summary: ${ticket.summary}
      - Description: ${ticket.description}
      - Acceptance Criteria: ${ticket.criteria}

      Strict Rules:
      1. Format: Given/When/Then.
      2. Canvas/Visual Handling: Since the UI is rendered on Canvas, use visual steps.
         Example: 'When I visually click the "Upgrade" button' or 'Then the visual state should match "successful_login"'.
      3. Language: English
      4. Output: ONLY the raw Gherkin code, no markdown block wrappers.
    `;
  }

  private cleanResponse(text: string): string {
    return text
      .replace(/```gherkin/g, "")
      .replace(/```/g, "")
      .trim();
  }
}
