// 書櫃資料：tosaint.com/book/ 的唯一資料檔。
// 每多翻完一章，只要改這裡的 done（和需要時的 status），書櫃上的進度就會跟著變。
//   slug   資料夾名稱，書在 /book/<slug>/
//   zh/en  中英書名；author 原作者；year 原書年份（文字）
//   done/total/unit  已完成 / 全書總數 / 單位（章、裝置……）
//   status "complete" 完成、"progress" 翻譯中、"sample" 樣本
//   cover  書櫃卡片用的圖（書資料夾裡的相對路徑），art: "line" 線稿（深色模式反白）或 "photo"
//   blurb  一句話介紹
window.SHELF = [
  {
    slug: "made-in-germany",
    zh: "德國製造", en: "Made in Germany",
    author: "E. E. Williams", year: "1896",
    done: 8, total: 8, unit: "章", status: "complete",
    cover: null, art: "line",
    blurb: "英國記者警告「世界工廠」正被德國追上，全八章繁體中文譯述，附導讀、編按與單元測驗。"
  },
  {
    slug: "woodwork-joints",
    zh: "木工接合", en: "Woodwork Joints",
    author: "William Fairham", year: "20 世紀初",
    done: 1, total: 15, unit: "章", status: "sample",
    cover: "img/a007.jpg", art: "line",
    blurb: "從拼板、半搭、鳩尾到益智榫，逐段中英對照，接頭做成可轉、可拆、可剖的 3D 模型。"
  },
  {
    slug: "how-it-works",
    zh: "運作原理", en: "How It Works",
    author: "Archibald Williams", year: "20 世紀初",
    done: 1, total: 20, unit: "章", status: "sample",
    cover: "img/i01.jpg", art: "line",
    blurb: "蒸汽機、電報、照相機、鐘錶背後的原理，逐段中英對照，原書示意圖放回原位。"
  },
  {
    slug: "useful-inventions",
    zh: "實用發明的故事", en: "Stories of Useful Inventions",
    author: "S. E. Forman", year: "1911",
    done: 1, total: 16, unit: "章", status: "sample",
    cover: "img/cover.jpg", art: "photo",
    blurb: "火柴、燈、犁、織布機、時鐘……十六個發明故事，加上時間軸、原理動畫與課堂提問。"
  },
  {
    slug: "hero-pneumatics",
    zh: "希羅機關圖鑑", en: "The Pneumatics of Hero of Alexandria",
    author: "Hero of Alexandria · Bennet Woodcroft 英譯", year: "1851",
    done: 5, total: 78, unit: "裝置", status: "sample",
    cover: "img/cover.jpg", art: "line",
    blurb: "兩千年前的 78 個水、氣、火機關，每個做成圖鑑卡：原文對照、原書圖、會動的剖面。"
  },
  {
    slug: "story-of-electricity",
    zh: "電的故事", en: "The Story of Electricity",
    author: "John Munro", year: "1915",
    done: 10, total: 12, unit: "章", status: "progress",
    cover: "cover.svg", art: "line",
    blurb: "從摩擦起電、電池、電磁到電報、電燈與電車，逐段中英對照，每章配可以拖拉的電學小實驗與 Arduino 動手做。"
  }
];
