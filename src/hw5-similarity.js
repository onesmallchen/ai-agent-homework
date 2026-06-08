/**
 * 作業 5：向量相似度實驗
 *
 * 使用 Embeddings API，實驗不同文字之間的相似度計算。
 *
 * 測試資料：
 *   第 1 組：意思相近的句子（關於貓）
 *   第 2 組：意思不同的句子（不同主題）
 *   第 3 組：自己設計的測試案例（關於程式設計）
 *
 * 驗收標準：
 * ✅ 能成功呼叫 Embeddings API 取得向量
 * ✅ 能計算並輸出兩兩句子的相似度
 * ✅ 意思相近的句子相似度明顯高於意思不同的句子
 */
import { client } from "../lib/openai.js";
import { spinner } from "../utils/spinner.js";

const EMBEDDING_MODEL = "text-embedding-3-small";

// ===== 三組測試資料 =====

const groups = [
  {
    name: "第 1 組：意思相近（關於貓）",
    sentences: ["我喜歡貓", "貓咪很可愛", "我養了一隻貓"],
  },
  {
    name: "第 2 組：意思不同（不同主題）",
    sentences: ["今天天氣很好", "我要去買菜", "電腦壞了"],
  },
  {
    name: "第 3 組：自訂測試（關於程式設計）",
    sentences: [
      "JavaScript 是一種程式語言",
      "Node.js 可以用來寫後端應用程式",
      "今天中午吃了一碗牛肉麵",
    ],
  },
];

// ===== 計算 Cosine Similarity =====

function cosineSimilarity(a, b) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// ===== 取得 Embedding =====

async function getEmbeddings(texts) {
  const res = await client.embeddings.create({
    model: EMBEDDING_MODEL,
    input: texts,
  });
  return res.data.map((d) => d.embedding);
}

// ===== 主程式 =====

async function main() {
  console.log("🔬 向量相似度實驗\n");
  console.log(`模型：${EMBEDDING_MODEL}\n`);
  console.log("=".repeat(60));

  for (const group of groups) {
    console.log(`\n📌 ${group.name}`);
    console.log("-".repeat(40));

    // 顯示句子
    group.sentences.forEach((s, i) => {
      console.log(`  句子 ${i + 1}：「${s}」`);
    });
    console.log();

    // 取得向量
    const spin = spinner("取得向量中...").start();
    const embeddings = await getEmbeddings(group.sentences);
    spin.stop();

    console.log(`  ✅ 向量維度：${embeddings[0].length}`);
    console.log();

    // 計算兩兩相似度
    for (let i = 0; i < group.sentences.length; i++) {
      for (let j = i + 1; j < group.sentences.length; j++) {
        const similarity = cosineSimilarity(embeddings[i], embeddings[j]);
        const bar = "█".repeat(Math.round(similarity * 30));
        console.log(
          `  「${group.sentences[i]}」 ↔ 「${group.sentences[j]}」`
        );
        console.log(`  相似度：${similarity.toFixed(4)} ${bar}`);
        console.log();
      }
    }

    console.log("=".repeat(60));
  }

  // ===== 結果分析 =====
  console.log("\n📊 結果分析：");
  console.log("  - 第 1 組（相近主題）的句子間相似度應明顯較高");
  console.log("  - 第 2 組（不同主題）的句子間相似度應較低");
  console.log("  - 第 3 組中，前兩句（都與程式有關）的相似度應高於");
  console.log("    它們與第三句（牛肉麵）的相似度");
  console.log("\n✅ 實驗完成！");
}

main().catch((err) => {
  console.error("❌ 錯誤：", err.message);
  process.exit(1);
});
