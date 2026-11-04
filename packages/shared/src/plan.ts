import { START, TOTAL_WEEKS } from "./dates";
import type { Group, Phase, Plan, Resource, Tag, Task, Week } from "./types";

export const TAG_GROUP: Record<Tag, Group> = {
  复健: "基础", 工程: "基础", 数学: "基础", 缓冲: "基础",
  算法: "算法", 机器学习: "机器学习", 大模型: "大模型",
  Kaggle: "项目", 项目: "项目", 毕设: "项目", 求职: "求职",
};

export const GROUPS: Group[] = ["基础", "算法", "机器学习", "大模型", "项目", "求职"];

export const LINKS = {
  cs50p: "https://cs50.harvard.edu/python/",
  hello: "https://www.hello-algo.com/",
  hot100: "https://leetcode.cn/studyplan/top-100-liked/",
  neet: "https://neetcode.io/practice",
  missing: "https://missing.csail.mit.edu/",
  la: "https://www.3blue1brown.com/topics/linear-algebra",
  mml: "https://mml-book.github.io/",
  homl: "https://github.com/ageron/handson-ml3",
  torch: "https://pytorch.org/tutorials/beginner/basics/intro.html",
  z2h: "https://karpathy.ai/zero-to-hero.html",
  it: "https://jalammar.github.io/illustrated-transformer/",
  attn: "https://arxiv.org/abs/1706.03762",
  hf: "https://huggingface.co/learn/llm-course",
  peft: "https://huggingface.co/docs/peft",
  clip: "https://arxiv.org/abs/2103.00020",
  llava: "https://llava-vl.github.io/",
  kaggle: "https://www.kaggle.com/competitions",
  gradio: "https://www.gradio.app/",
  spaces: "https://huggingface.co/spaces",
  docker: "https://docs.docker.com/get-started/",
  mlint: "https://huyenchip.com/ml-interviews-book/",
  d2l: "https://zh.d2l.ai/",
} as const;

type LinkKey = keyof typeof LINKS;
type RawTask = [Tag, string, LinkKey?];
type RawWeek = { title: string; light?: boolean; tasks: RawTask[] };

export const PHASES: Phase[] = [
  { id: "p0", code: "P0", name: "找回手感", weeks: [1, 2], color: "amber",
    desc: "不用 AI，把 Python 基本功捡回来。", split: "每天约 5 小时，其中 4 小时手写练习。" },
  { id: "p1", code: "P1", name: "基础冲刺", weeks: [3, 12], color: "chart",
    desc: "趁课少，把算法和机器学习面试基础一次打牢；第 10 周起打一场 CV 方向的 Kaggle 比赛。",
    split: "每天约 5 小时：算法 2 小时，机器学习与 PyTorch 2 小时，数学或 Kaggle 1 小时。" },
  { id: "p2", code: "P2", name: "大模型与毕设", weeks: [13, 29], color: "route",
    desc: "毕设是主线，课余吃透 Transformer、微调和多模态大模型，同时刷 NeetCode 150。",
    split: "每天约 4 小时（毕设另算）：大模型 2.5 小时，算法 1 小时，论文 0.5 小时。" },
  { id: "p3", code: "P3", name: "项目与求职", weeks: [30, 40], color: "ok",
    desc: "毕业后到入学前，做出一个能演示的多模态项目，算法刷第二轮，备好英文简历和面试。",
    split: "每天约 5 小时：项目 2.5 小时，算法 1.5 小时，求职准备 1 小时。" },
];

const RAW_WEEKS: RawWeek[] = [
  { title: "摸底与复健", tasks: [["复健", "摸底：3 道 LeetCode 简单题，每题限时 20 分钟，不用 AI，记下能写出几道", "hot100"], ["工程", "关掉编辑器的 AI 补全；新建 GitHub 学习仓库，每天提交笔记和代码"], ["复健", "CS50P PSet 0–2 全部手写完成（用 check50 自测）", "cs50p"], ["复健", "CS50P PSet 3–4 手写完成", "cs50p"], ["数学", "线性代数速复：矩阵乘法、特征值、SVD 的直观含义", "la"]] },
  { title: "复健收尾", tasks: [["复健", "CS50P PSet 5–6：单元测试、文件读写", "cs50p"], ["复健", "CS50P PSet 7–8：正则表达式、面向对象", "cs50p"], ["工程", "Git 不查资料也能用：branch、rebase、stash、解决冲突", "missing"], ["算法", "《Hello 算法》：复杂度、数组、链表，每个结构亲手实现", "hello"], ["复健", "复测：再做 3 道新的简单题，和第 1 周对比"]] },
  { title: "哈希与双指针", tasks: [["算法", "《Hello 算法》：栈、队列、哈希表，亲手实现", "hello"], ["算法", "热题 100：哈希 3 题 + 双指针 4 题", "hot100"], ["机器学习", "NumPy 手写线性回归：梯度下降和正规方程两种解法"], ["数学", "概率速复：条件概率、贝叶斯、常见分布、期望与方差", "mml"]] },
  { title: "树与逻辑回归", tasks: [["算法", "《Hello 算法》：二叉树、堆", "hello"], ["算法", "热题 100：滑动窗口 2 题 + 子串 3 题 + 普通数组 5 题", "hot100"], ["机器学习", "NumPy 手写逻辑回归，自己推导交叉熵的梯度"], ["机器学习", "面试笔记：偏差与方差、过拟合、L1/L2 正则化"]] },
  { title: "图与评价指标", tasks: [["算法", "《Hello 算法》：图、BFS、DFS", "hello"], ["算法", "热题 100：矩阵 4 题 + 链表前 6 题", "hot100"], ["机器学习", "NumPy 手写 k-means 和 KNN"], ["机器学习", "面试笔记：Precision、Recall、F1、ROC-AUC、mAP 怎么算、什么时候用"], ["算法", "本周错题全部重做一遍"]] },
  { title: "排序与反向传播", tasks: [["算法", "《Hello 算法》：排序、分治、回溯", "hello"], ["算法", "热题 100：链表剩余 8 题", "hot100"], ["机器学习", "NumPy 手写两层神经网络和反向传播，不看资料推导一遍"], ["机器学习", "面试笔记：决策树、随机森林、GBDT / XGBoost 原理", "homl"]] },
  { title: "动态规划与 PyTorch", tasks: [["算法", "《Hello 算法》：动态规划、贪心", "hello"], ["算法", "热题 100：二叉树前 8 题", "hot100"], ["工程", "PyTorch 从空白文件写 Dataset、DataLoader、训练循环、保存与加载模型", "torch"], ["机器学习", "面试笔记：SGD / Momentum / Adam、BatchNorm、Dropout"]] },
  { title: "缓冲周", light: true, tasks: [["缓冲", "补齐前 7 周没完成的任务"], ["算法", "热题 100 已做题第二遍：只重做曾经卡住的"], ["复健", "写一篇阶段复盘发到 GitHub：手写能力恢复到什么程度"]] },
  { title: "CV 手写题", tasks: [["算法", "热题 100：二叉树剩余 7 题 + 图论 4 题", "hot100"], ["工程", "CV 高频手写题：IoU、NMS、卷积输出尺寸计算"], ["工程", "用 PyTorch 自己设计一个小 CNN，在 CIFAR-10 上训练到 85% 以上"], ["机器学习", "面试笔记：ResNet、FPN，以及把你项目里的 YOLO 结构讲清楚"]] },
  { title: "读源码，开比赛", tasks: [["算法", "热题 100：回溯 8 题", "hot100"], ["工程", "读 YOLO 源码：数据增强、标签分配、损失函数，写解读笔记"], ["Kaggle", "选一场 CV 比赛：剩余 6 周以上，免费 GPU 跑得动，读规则和讨论区", "kaggle"], ["机器学习", "面试笔记：样本不平衡、数据泄漏、交叉验证"]] },
  { title: "比赛 baseline", tasks: [["算法", "热题 100：二分查找 6 题 + 栈 5 题", "hot100"], ["Kaggle", "建立可靠的本地验证方案，提交第一版 baseline"], ["大模型", "预习：图解 Transformer", "it"]] },
  { title: "阶段一收尾", tasks: [["算法", "热题 100：堆 3 题 + 贪心 4 题", "hot100"], ["Kaggle", "迭代：数据增强、换更强的 backbone、调参，每次实验都记录"], ["机器学习", "把阶段一的面试笔记整理成一份能反复复习的文档"], ["算法", "热题 100 错题重做"]] },
  { title: "micrograd", tasks: [["算法", "热题 100：动态规划前 5 题", "hot100"], ["大模型", "Karpathy 第 1 集：micrograd，每一行自己敲", "z2h"], ["Kaggle", "读高分公开 notebook 的思路，只借鉴思路，不照搬代码"], ["毕设", "确定毕设题目，尽量对齐多模态方向"]] },
  { title: "春节周", light: true, tasks: [["缓冲", "春节期间只保持每天 2 道题"], ["算法", "热题 100：动态规划剩余题 + 多维动态规划", "hot100"]] },
  { title: "makemore", tasks: [["大模型", "Karpathy 第 2 集：makemore 二元模型", "z2h"], ["Kaggle", "适度做模型融合，选定最终提交"], ["算法", "热题 100 全部完成；开始做 NeetCode 150 里没做过的题", "neet"], ["毕设", "读 10 篇相关文献，写开题报告或综述"]] },
  { title: "赛后复盘", tasks: [["大模型", "Karpathy 第 3 集：MLP", "z2h"], ["Kaggle", "比赛结束后精读前 3 名方案，写一篇赛后总结"], ["算法", "NeetCode：Arrays & Hashing、Two Pointers 中没做过的", "neet"], ["毕设", "搭好实验框架，跑通 baseline"]] },
  { title: "BatchNorm", tasks: [["大模型", "Karpathy 第 4–5 集：激活值与 BatchNorm、手动反向传播", "z2h"], ["算法", "NeetCode：Sliding Window、Stack", "neet"], ["毕设", "推进实验"]] },
  { title: "WaveNet 与注意力", tasks: [["大模型", "Karpathy 第 6 集：WaveNet", "z2h"], ["大模型", "精读 Attention Is All You Need", "attn"], ["算法", "NeetCode：Binary Search、Linked List", "neet"], ["毕设", "推进实验"]] },
  { title: "从零构建 GPT（上）", tasks: [["大模型", "Karpathy 第 7 集：从零构建 GPT（最重要的一集，花两周）", "z2h"], ["算法", "NeetCode：Trees", "neet"], ["毕设", "推进实验"]] },
  { title: "从零构建 GPT（下）", tasks: [["大模型", "不看视频，从空白文件重写 GPT：self-attention、多头注意力、位置编码"], ["算法", "NeetCode：Tries、Heap", "neet"], ["毕设", "推进实验"]] },
  { title: "Tokenizer 与 HF", tasks: [["大模型", "Karpathy 第 8 集：GPT Tokenizer，亲手实现 BPE", "z2h"], ["大模型", "Hugging Face LLM 课程第 1–2 章：Transformers 与 pipeline", "hf"], ["算法", "NeetCode：Backtracking", "neet"], ["毕设", "推进实验"]] },
  { title: "微调与 LoRA", tasks: [["大模型", "Hugging Face LLM 课程第 3 章：微调预训练模型", "hf"], ["大模型", "精读 LoRA 论文，用 PEFT 给一个小模型做 LoRA 微调", "peft"], ["算法", "NeetCode：Graphs", "neet"], ["毕设", "推进实验"]] },
  { title: "缓冲周", light: true, tasks: [["缓冲", "补齐没完成的任务"], ["算法", "NeetCode 已做题错题重做"]] },
  { title: "ViT 与 CLIP", tasks: [["大模型", "精读 ViT 和 CLIP 论文", "clip"], ["大模型", "用 CLIP 做零样本分类，在你的红外 / 可见光数据上测试"], ["算法", "NeetCode：1-D DP", "neet"], ["毕设", "推进实验"]] },
  { title: "VLM 与 RAG", tasks: [["大模型", "读 LLaVA 论文，搞懂 VLM 结构：视觉编码器 + 投影层 + LLM", "llava"], ["大模型", "自己实现一个 RAG：检索 + 生成，并设计评估（召回率、答案正确率）"], ["算法", "NeetCode：2-D DP", "neet"], ["毕设", "推进实验"]] },
  { title: "VLM 实测", tasks: [["大模型", "本地部署一个开源 VLM，测试它在无人机 / 红外场景的表现，记录失败案例"], ["算法", "NeetCode：Greedy、Intervals", "neet"], ["毕设", "完成论文初稿"]] },
  { title: "旗舰项目立项", tasks: [["项目", "确定旗舰项目方案：VLM + 你的多模态数据，写一页设计文档"], ["算法", "NeetCode：剩余类别", "neet"], ["毕设", "修改论文"]] },
  { title: "数据集", tasks: [["项目", "构建数据集：整理、标注图文对或问答对"], ["算法", "NeetCode 150 第一遍完成", "neet"], ["毕设", "论文定稿"]] },
  { title: "答辩准备", tasks: [["毕设", "准备答辩"], ["项目", "跑通 VLM 的 LoRA 微调 baseline"], ["算法", "每天 2 题保持手感"]] },
  { title: "答辩与毕业", light: true, tasks: [["毕设", "答辩、毕业手续"], ["算法", "每天 2 题保持手感"]] },
  { title: "微调实验", tasks: [["项目", "对比实验：零样本、不同 LoRA 配置，记录指标"], ["算法", "第二轮：热题 100 错题重做", "hot100"], ["工程", "Docker 入门：把项目打包成镜像", "docker"]] },
  { title: "消融与简历", tasks: [["项目", "消融实验 + 失败案例分析"], ["算法", "第二轮：NeetCode 错题重做（Trees、Graphs）", "neet"], ["求职", "英文简历初稿：突出多模态主线，每段经历都写结果和数字"]] },
  { title: "上线 Demo", tasks: [["项目", "做 Gradio Demo，部署到 Hugging Face Spaces", "spaces"], ["算法", "限时模拟：每周 2 次，45 分钟 2 题"], ["求职", "用 STAR 结构准备 3 段经历的英文讲述：微软实习、双模态检测、无人机项目"]] },
  { title: "打磨展示", tasks: [["项目", "打磨 README：动机、方法、结果表、Demo 链接"], ["算法", "第二轮：NeetCode 错题重做（DP）", "neet"], ["求职", "用英文把机器学习面试题过一遍", "mlint"]] },
  { title: "博客与系统设计", tasks: [["项目", "写一篇技术博客介绍旗舰项目（中英文各一版）"], ["求职", "机器学习系统设计入门：一个检测或推荐系统从数据到上线怎么设计"], ["算法", "限时模拟 2 次"]] },
  { title: "模拟面试", tasks: [["求职", "英文模拟面试：找同学或用 AI 扮演面试官（写代码部分不让 AI 帮忙）"], ["算法", "高频题第三遍"], ["工程", "整理 GitHub 主页，置顶 3 个最好的项目"]] },
  { title: "岗位调研", tasks: [["求职", "调研新加坡目标公司和岗位，做一张表：岗位要求、招聘时间"], ["求职", "按岗位要求再改一版简历"], ["算法", "限时模拟 2 次"]] },
  { title: "缓冲周", light: true, tasks: [["缓冲", "补齐没完成的任务"], ["求职", "完善 LinkedIn 主页"]] },
  { title: "入学前冲刺", tasks: [["算法", "按岗位要求的薄弱类型专项练习"], ["求职", "查好 NUS / NTU 开学后的招聘会和实习招聘时间"]] },
  { title: "抵达", tasks: [["算法", "保持每天 2 题"], ["求职", "确认简历、作品集、GitHub 全部就绪，带着它们入学"]] },
];

export const WEEKS: Week[] = RAW_WEEKS.map((raw, i) => {
  const week = i + 1;
  const tasks: Task[] = raw.tasks.map(([tag, text, link], j) => ({
    id: `w${week}-${j}`,
    tag,
    group: TAG_GROUP[tag],
    text,
    ...(link ? { link: LINKS[link] } : {}),
  }));
  return { week, title: raw.title, ...(raw.light ? { light: true } : {}), tasks };
});

export const ALL_TASK_IDS: string[] = WEEKS.flatMap((w) => w.tasks.map((t) => t.id));
export const TASK_ID_SET = new Set(ALL_TASK_IDS);

export const phaseOf = (week: number): Phase =>
  PHASES.find((p) => week >= p.weeks[0] && week <= p.weeks[1]) ?? PHASES[PHASES.length - 1];

export const weekTaskIds = (week: number): string[] => WEEKS[week - 1]?.tasks.map((t) => t.id) ?? [];

export const phaseTaskIds = (phase: Phase): string[] =>
  WEEKS.filter((w) => w.week >= phase.weeks[0] && w.week <= phase.weeks[1]).flatMap((w) => w.tasks.map((t) => t.id));

export const RESOURCES: Resource[] = [
  { name: "CS50P 课程与习题", host: "cs50.harvard.edu", url: LINKS.cs50p },
  { name: "Hello 算法", host: "hello-algo.com", url: LINKS.hello },
  { name: "LeetCode 热题 100", host: "leetcode.cn", url: LINKS.hot100 },
  { name: "NeetCode 150", host: "neetcode.io", url: LINKS.neet },
  { name: "The Missing Semester", host: "missing.csail.mit.edu", url: LINKS.missing },
  { name: "3Blue1Brown 线性代数", host: "3blue1brown.com", url: LINKS.la },
  { name: "Mathematics for Machine Learning", host: "mml-book.github.io", url: LINKS.mml },
  { name: "Hands-On ML 第 3 版", host: "github.com", url: LINKS.homl },
  { name: "PyTorch 官方入门教程", host: "pytorch.org", url: LINKS.torch },
  { name: "Karpathy：Zero to Hero", host: "karpathy.ai", url: LINKS.z2h },
  { name: "图解 Transformer", host: "jalammar.github.io", url: LINKS.it },
  { name: "动手学深度学习", host: "zh.d2l.ai", url: LINKS.d2l },
  { name: "Hugging Face LLM 课程", host: "huggingface.co", url: LINKS.hf },
  { name: "PEFT 与 LoRA 文档", host: "huggingface.co", url: LINKS.peft },
  { name: "LLaVA", host: "llava-vl.github.io", url: LINKS.llava },
  { name: "Kaggle 比赛", host: "kaggle.com", url: LINKS.kaggle },
  { name: "Gradio", host: "gradio.app", url: LINKS.gradio },
  { name: "Machine Learning Interviews Book", host: "huyenchip.com", url: LINKS.mlint },
];

export const PLAN: Plan = { start: START, totalWeeks: TOTAL_WEEKS, phases: PHASES, weeks: WEEKS, resources: RESOURCES };
