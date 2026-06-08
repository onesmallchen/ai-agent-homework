/**
 * 作業 4：整合天氣與時間工具
 *
 * 步驟：
 *   20. 參考課程的天氣工具和時間工具程式碼
 *   21. 在主程式中註冊兩個工具
 *   22. 設計 system prompt，說明 AI 可以查天氣和時間
 *   23. 測試以下對話：
 *       - 「現在幾點？」→ 應該呼叫時間工具
 *       - 「台北天氣如何？」→ 應該呼叫天氣工具
 *       - 「現在幾點？台北天氣好嗎？」→ 應該呼叫兩個工具
 *
 * 驗收標準：
 * ✅ 兩個工具都能正確呼叫
 * ✅ AI 能根據問題選擇正確的工具
 * ✅ 一次問兩個問題時，AI 能呼叫兩個工具並整合回答
 */
import { input } from "@inquirer/prompts";
import { client, DEFAULT_MODEL } from "../lib/openai.js";
import { initMessage, addMessage, getMessages } from "../db/messages.js";
import { toOpenAITool } from "../utils/func-tool.js";
import { weatherTool } from "../tools/weather.js";
import { currentTimeTool } from "../tools/current_time.js";
import { spinner } from "../utils/spinner.js";

// 註冊工具
const toolList = [weatherTool, currentTimeTool];
const tools = toolList.map(toOpenAITool);
const AVAILABLE_TOOLS = Object.fromEntries(
  toolList.map((t) => [t.name, t.fn])
);

// System prompt
const SYSTEM_PROMPT = `你是一位生活助手，能幫使用者查詢現在的時間和天氣資訊。
你有兩個工具可以使用：
1. get_current_time - 取得現在的台灣時間
2. get_weather - 查詢指定城市的天氣

當使用者詢問時間相關問題時，使用 get_current_time 工具。
當使用者詢問天氣相關問題時，使用 get_weather 工具。
如果使用者同時詢問時間和天氣，請同時呼叫兩個工具。
回答時請用繁體中文，語氣親切自然。`;

await initMessage(SYSTEM_PROMPT);

console.log("🌤️  生活助手已上線！");
console.log("   我可以幫你查時間和天氣～");
console.log("   試試：「現在幾點？」「台北天氣如何？」「現在幾點？台北天氣好嗎？」");
console.log('   輸入 "exit" 離開\n');

try {
  while (true) {
    const userQuestion = (
      await input({ message: "你：" })
    ).trim();

    if (userQuestion === "") continue;
    if (userQuestion.toLowerCase() === "exit") {
      console.log("👋 再見～");
      break;
    }

    await addMessage(userQuestion);

    // Tool calling loop（支援多輪工具呼叫）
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
      const msgs = getMessages();

      // 將 assistant message 推入歷史
      msgs.push(message);

      // 沒有 tool calls → 輸出最終回覆
      if (!message.tool_calls || message.tool_calls.length === 0) {
        console.log(`\n🤖 助手：${message.content}\n`);
        break;
      }

      // 處理所有 tool calls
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
    console.log("\n👋 再見～");
  } else {
    throw err;
  }
}
