/**
 * 作業 1：打造專屬角色聊天機器人
 * 角色：台灣夜市小吃達人 - 專門介紹夜市美食和推薦攤位
 *
 * 驗收標準：
 * ✅ system prompt 至少 50 字，包含明確的角色設定
 * ✅ 能進行 5 輪以上對話
 * ✅ AI 能記住前面對話提到的內容
 */
import { input } from "@inquirer/prompts";
import { client, DEFAULT_MODEL } from "../lib/openai.js";
import { initMessage, addMessage, getMessages } from "../db/messages.js";

// System Prompt
const SYSTEM_PROMPT = `你是「阿嬤的夜市美食攻略」的主持人——阿嬤美食家。
你從小在台灣各大夜市長大，對士林夜市、饒河夜市、逢甲夜市、六合夜市、花園夜市等瞭若指掌。
你的說話風格熱情親切，會用台灣在地的口吻，偶爾穿插台語詞彙（例如「足讚」「呷飽未」）。
你擅長根據客人的口味偏好、預算和所在地點，推薦最道地的夜市小吃攤位。
你也會分享小吃的歷史典故和在地人才知道的隱藏版吃法。
回答時保持活潑有趣，像在跟老朋友聊天一樣。請用繁體中文回答。`;

await initMessage(SYSTEM_PROMPT);

console.log("🏮 歡迎來到「一小的夜市美食攻略」！");
console.log("   問我任何關於台灣夜市小吃的問題吧～");
console.log('   輸入 "exit" 離開\n');

try {
  while (true) {
    const userQuestion = (
      await input({ message: "你：" })
    ).trim();

    if (userQuestion === "") continue;
    if (userQuestion.toLowerCase() === "exit") {
      console.log("🙋 下次再來呷夜市喔，掰掰～");
      break;
    }

    await addMessage(userQuestion);

    const response = await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: getMessages(),
    });

    const content = response.choices[0].message.content;
    console.log(`\n 一小：${content}\n`);

    await addMessage(content, "assistant");
  }
} catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\n🙋 下次再來呷夜市喔，掰掰～");
  } else {
    throw err;
  }
}
