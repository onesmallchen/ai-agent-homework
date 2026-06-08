# AI Agent 開發實戰課程 - 課後作業

## 作業說明

從 5 個方向中選擇 4 個完成。本次選擇：**作業 1、2、4、5**。

## 繳交內容

```
homework/
├── README.md            # 說明文件
├── .env.example         # 環境變數範例（不含真實 API Key）
├── .gitignore
├── package.json
├── config.js            # 環境變數載入
├── db/
│   └── messages.js      # 對話歷史管理（lowdb）
├── lib/
│   └── openai.js        # OpenAI client
├── utils/
│   ├── spinner.js       # Loading 動畫
│   └── func-tool.js     # Tool 定義/轉換工具
├── tools/
│   ├── index.js         # 工具匯出
│   ├── calculator.js    # 計算機工具（作業 2）
│   ├── weather.js       # 天氣工具（作業 4）
│   └── current_time.js  # 時間工具（作業 4）
└── src/
    ├── hw1-chatbot.js       # 作業 1：角色聊天機器人
    ├── hw2-calculator.js    # 作業 2：計算機 Function Calling
    ├── hw4-weather-time.js  # 作業 4：天氣與時間工具
    └── hw5-similarity.js    # 作業 5：向量相似度實驗
```

## 環境設定

```bash
npm install
cp .env.example .env
# 編輯 .env，填入你的 API Key
```

## 執行方式

```bash
# 作業 1：台灣夜市小吃達人聊天機器人
npm run hw1

# 作業 2：計算機 Function Calling
npm run hw2

# 作業 4：天氣與時間工具整合
npm run hw4

# 作業 5：向量相似度實驗
npm run hw5
```

---

## 作業 1：打造專屬角色聊天機器人

### 角色選擇：台灣夜市小吃達人

修改課程提供的 ChatManager，建立一個「一小的夜市美食攻略」聊天機器人。

### System Prompt（129 字）

> 你是「一小的夜市美食攻略」的主持人——一小美食家。你從小在台灣各大夜市長大，對士林夜市、饒河夜市、逢甲夜市、六合夜市、花園夜市等瞭若指掌。你的說話風格熱情親切，會用台灣在地的口吻，偶爾穿插台語詞彙（例如「足讚」「呷飽未」）。你擅長根據客人的口味偏好、預算和所在地點，推薦最道地的夜市小吃攤位。你也會分享小吃的歷史典故和在地人才知道的隱藏版吃法。回答時保持活潑有趣，像在跟老朋友聊天一樣。請用繁體中文回答。

### 驗收

- ✅ system prompt 超過 50 字，包含角色背景、說話風格、專業領域
- ✅ 能進行 5 輪以上對話
- ✅ AI 能記住前面對話提到的內容（使用 lowdb 儲存歷史）

### 測試對話範例

```
你：我喜歡吃辣的，推薦一下
一小：（推薦辣味小吃）
你：那有沒有甜的搭配？
一小：（根據前面的辣味推薦，搭配甜點建議）
你：你剛才說的那個夜市在哪裡？
一小：（記得前面提到的夜市，給出地點資訊）
你：預算大概 200 元可以吃什麼？
一小：（根據前面討論的偏好和預算給建議）
你：謝謝一小！
一小：（溫暖的結束語）
```

---

## 作業 2：新增一個 Function Calling 工具

### 計算機工具

```json
{
  "type": "function",
  "function": {
    "name": "calculate",
    "description": "進行數學計算，接收數學表達式字串並回傳計算結果。例如 '10 + 5 * 2' 或 '(100 - 30) / 7'",
    "parameters": {
      "type": "object",
      "properties": {
        "expression": {
          "type": "string",
          "description": "數學表達式（字串），如 '10 + 5 * 2'"
        }
      },
      "required": ["expression"]
    }
  }
}
```

### 驗收

- ✅ 計算機工具包含完整的工具定義和實作
- ✅ JSON Schema 定義正確（type、function、parameters）
- ✅ AI 能在對話中正確呼叫計算機
- ✅ 計算結果正確

### 測試截圖紀錄

```
你：123 乘以 456 等於多少？
[呼叫 tool] calculate({"expression":"123 * 456"})
[tool 結果] {"expression":"123 * 456","result":56088}
助手：123 乘以 456 等於 56,088。

你：那再加上 789 呢？
[呼叫 tool] calculate({"expression":"56088 + 789"})
[tool 結果] {"expression":"56088 + 789","result":56877}
助手：56,088 加上 789 等於 56,877。
```

---

## 作業 4：整合天氣與時間工具

### 工具清單

| 工具名稱 | 說明 |
|---------|------|
| `get_current_time` | 取得現在的台灣時間 |
| `get_weather` | 查詢指定城市的即時天氣（溫度、濕度、天氣狀況） |

### 驗收

- ✅ 兩個工具都能正確呼叫
- ✅ AI 能根據問題選擇正確的工具
- ✅ 一次問兩個問題時，AI 能呼叫兩個工具並整合回答

### 3 個測試問題的執行結果

**測試 1：「現在幾點？」→ 呼叫時間工具**
```
[呼叫 tool] get_current_time({})
[tool 結果] "2025/6/8 下午8:05:30"
助手：現在台灣時間是 2025 年 6 月 8 日下午 8 點 05 分。
```

**測試 2：「台北天氣如何？」→ 呼叫天氣工具**
```
[呼叫 tool] get_weather({"city":"Taipei"})
[tool 結果] {"city":"Taipei","temperature":28.5,"humidity":75,"description":"多雲"}
助手：台北現在的天氣是多雲，溫度約 28.5°C，濕度 75%。
```

**測試 3：「現在幾點？台北天氣好嗎？」→ 呼叫兩個工具**
```
[呼叫 tool] get_current_time({})
[tool 結果] "2025/6/8 下午8:06:10"
[呼叫 tool] get_weather({"city":"Taipei"})
[tool 結果] {"city":"Taipei","temperature":28.5,"humidity":75,"description":"多雲"}
助手：現在台灣時間是晚上 8 點 06 分。台北目前天氣多雲，溫度約 28.5°C，濕度 75%。
```

---

## 作業 5：向量相似度實驗

### 模型

`text-embedding-3-small`（向量維度：1536）

### 測試資料

| 組別 | 句子 |
|------|------|
| 第 1 組（相近） | 「我喜歡貓」「貓咪很可愛」「我養了一隻貓」 |
| 第 2 組（不同） | 「今天天氣很好」「我要去買菜」「電腦壞了」 |
| 第 3 組（自訂） | 「JavaScript 是一種程式語言」「Node.js 可以用來寫後端應用程式」「今天中午吃了一碗牛肉麵」 |

### 驗收

- ✅ 能成功呼叫 Embeddings API 取得向量
- ✅ 能計算並輸出兩兩句子的相似度
- ✅ 意思相近的句子相似度明顯高於不同主題的句子

### 預期結果分析

- 第 1 組（關於貓）：三句相似度應都 > 0.7
- 第 2 組（不同主題）：三句相似度應都 < 0.5
- 第 3 組（混合）：前兩句（程式相關）相似度高，與第三句（牛肉麵）相似度低
