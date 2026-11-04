import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Preflight as PreflightState } from "@fp/shared";
import { usePreflight, useSetPreflight } from "../api/hooks";
import { toast } from "../store/toast";
import { cn } from "../lib/ui";

const CHECKS = [
  { title: "关掉 AI 补全", text: "刷题和手写练习时关掉编辑器补全和 AI 对话。卡住 20 到 30 分钟才求助，只要提示。" },
  { title: "每道题写三遍", text: "先想 10 分钟再动手，卡 30 分钟才看题解；看懂后关掉重写，隔天和隔一周再各写一遍。" },
  { title: "项目代码讲得清", text: "做项目可以开自动驾驶，但 AI 写的每一行都要看得懂、讲得清，出了 bug 能自己调。" },
];

const ASK = "这是我的代码和报错。请先解释错误原因，不要给完整答案；请给我一个排查步骤和一个最小提示。";

/** Three switches that reset every day on the server. */
export function Preflight() {
  const { data } = usePreflight();
  const save = useSetPreflight();
  const items = data?.items ?? [false, false, false];
  const cleared = items.every(Boolean);

  const flip = (i: number) => {
    const next = items.map((v, j) => (j === i ? !v : v)) as PreflightState["items"];
    save.mutate(next);
    if (next.every(Boolean)) toast("检查完毕，可以起飞");
  };

  return (
    <div>
      <div className="grid gap-3.5 md:grid-cols-3">
        {CHECKS.map((c, i) => (
          <label key={c.title} className={cn("card flex cursor-pointer flex-col gap-2 p-5 transition-colors", items[i] && "border-ok bg-ok/5")}>
            <span className="flex items-center justify-between gap-3">
              <b className="text-[17px]">{c.title}</b>
              <input type="checkbox" className="switch" checked={items[i]} onChange={() => flip(i)} />
            </span>
            <span className="text-sm leading-relaxed text-muted">{c.text}</span>
          </label>
        ))}
      </div>
      <div className="mt-3 min-h-[28px]">
        <AnimatePresence>
          {cleared && (
            <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-[15px] text-ok">
              检查完毕，可以起飞。今天也好好手写代码。
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <AskTemplate />
    </div>
  );
}

function AskTemplate() {
  const [label, setLabel] = useState("复制这段话");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ASK);
      setLabel("已复制");
    } catch {
      setLabel("复制失败，请手动选中");
    }
    setTimeout(() => setLabel("复制这段话"), 1800);
  };
  return (
    <div className="card mt-2 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 px-5 py-4">
      <p className="min-w-0 flex-1 basis-80 text-[15px]">
        <span className="text-muted">向 AI 求助时这样问：</span>
        {ASK}
      </p>
      <button type="button" className="btn-line" onClick={copy}>
        {label}
      </button>
    </div>
  );
}
