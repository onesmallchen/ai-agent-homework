import { z } from "zod";
import { defineTool } from "../utils/func-tool.js";

/**
 * 計算機工具 - 作業 2
 * 接收數學表達式字串，回傳計算結果
 */
function calculate({ expression }) {
  try {
    // 安全檢查：只允許數字、運算符號、括號、空白、小數點
    if (!/^[\d+\-*/().%\s]+$/.test(expression)) {
      return { error: "不合法的表達式，只允許數字和基本運算符號" };
    }
    const result = new Function(`return (${expression})`)();

    if (typeof result !== "number" || !isFinite(result)) {
      return { error: "計算結果不是有效的數字" };
    }

    return { expression, result };
  } catch (err) {
    return { error: `計算失敗：${err.message}` };
  }
}

export const calculatorTool = defineTool({
  name: "calculate",
  description: "進行數學計算，接收數學表達式字串並回傳計算結果。例如 '10 + 5 * 2' 或 '(100 - 30) / 7'",
  fn: calculate,
  parameters: z.object({
    expression: z.string().describe("數學表達式（字串），如 '10 + 5 * 2'"),
  }),
});
