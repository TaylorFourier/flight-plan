import { useHealth } from "../api/hooks";
import { cn } from "../lib/ui";

export function Footer() {
  const { isError, isSuccess } = useHealth();
  return (
    <footer className="wrap pb-12 pt-10 text-[13px] text-muted">
      <div className="flex flex-wrap items-center gap-2 border-t border-rule pt-5">
        <span className={cn("h-2 w-2 rounded-full", isError ? "bg-job" : isSuccess ? "bg-ok" : "bg-muted")} />
        {isError
          ? window.desktop
            ? "本地数据服务没有响应，改动暂时保存不了。请退出后重新打开飞往新加坡。"
            : "连不上本地服务器，改动暂时保存不了。请在项目目录运行 npm run dev。"
          : window.desktop
            ? "进度保存在这台 Mac 上。关掉窗口后番茄钟会在菜单栏里继续计时。"
            : "已连接本地服务器，进度保存在本机的 SQLite 数据库里。"}
      </div>
    </footer>
  );
}
