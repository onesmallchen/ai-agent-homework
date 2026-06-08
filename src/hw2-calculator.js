/**
 * 作業 2：新增一個 Function Calling 工具 — 計算機
 *
 * 計算機工具定義：
 *   name: calculate
 *   description: 進行數學計算
 *   parameters: expression（字串，如 "10 + 5 * 2"）
 *
 * 驗收標準：
 * ✅ 計算機工具包含完整的工具定義和實作
 * ✅ JSON Schema 定義正確（type、function、parameters）
 * ✅ AI 能在對話中正確呼叫計算機
 * ✅ 計算結果正確
 */
import { input } from "@inquirer/prompts";
import { client, DEFAULT_MODEL } from "../lib/openai.js";
import { initMessage, addMessage, getMessages } from "../db/messages.js";
import { toOpenAITool } from "../utils/func-tool.js";
import { calculatorTool } from "../tools/calculator.js";
import { spinner } from "../utils/spinner.js";

// 註冊工具
const tools = [toOpenAITool(calculatorTool)];
const AVAILABLE_TOOLS = {
  [calculatorTool.name]: calculatorTool.fn,
};

// System prompt
const SYSTEM_PROMPT = `你是一位數學小助手，能幫使用者進行各種數學運算。
當使用者提出數學計算需求時，請使用 calculate 工具來計算，不要自己心算。
回答時用繁體中文，並簡單解釋計算過程。`;

await initMessage(SYSTEM_PROMPT);

console.log("🧮 數學小助手已上線！");
console.log("   試試看問我數學問題，例如：「123 乘以 456 等於多少？」");
console.log('   輸入 "exit" 離開\n');

try {
  while (true) {
    const userQuestion = (
      await input({ message: "你：" })
    ).trim();

    if (userQuestion === "") continue;
    if (userQuestion.toLowerCase() === "exit") {
      console.log("👋 掰掰～");
      break;
    }

    await addMessage(userQuestion);

    while (true) {
      const spin = spinner("思考中...").start();

      const response = await client.chat.completions.create({
        model: DEFAULT_MODEL,
        messages: getMessages(),
        tools,
        tool_choice: "auto",
      });

      spin.stop();

      const message = response.choices[0].message;

      await addMessage(message.content || "", "assistant");

      if (!message.tool_calls || message.tool_calls.length === 0) {
        console.log(`\n🤖 助手：${message.content}\n`);
        break;
      }

      const msgs = getMessages();
      msgs[msgs.length - 1] = message;

      for (const toolCall of message.tool_calls) {
        const fnName = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments);
        console.log(`\n[呼叫 tool] ${fnName}(${JSON.stringify(args)})`);

        const fn = AVAILABLE_TOOLS[fnName];
        const result = await fn(args);
        console.log(`[tool 結果] ${JSON.stringify(result)}`);

        msgs.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        });
      }
    }
  }
} catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\n👋 掰掰～");
  } else {
    throw err;
  }
}
