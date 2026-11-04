import { useHealth } from "../api/hooks";
import { cn } from "../lib/ui";

export function Footer() {
  const { isError, isSuccess } = useHealth();
  return (
    <footer className="wrap pb-12 pt-10 text-[13px] text-muted">
      <div className="flex flex-wrap items-center gap-2 border-t border-rule pt-5">
        <span className={cn("h-2 w-2 rounded-full", isError ? "bg-job" : isSuccess ? "bg-ok" : "bg-muted")} />
        {isError ? "连不上本地服务器，改动暂时保存不了。请在项目目录运行 npm run dev。" : "已连接本地服务器，进度保存在本机的 SQLite 数据库里。"}
      </div>
    </footer>
  );
}
