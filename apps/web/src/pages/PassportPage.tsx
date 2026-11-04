import { useStamps } from "../api/hooks";
import { StampGrid } from "../components/StampGrid";

export function PassportPage() {
  const { data: stamps, isLoading } = useStamps();
  const earned = stamps?.filter((s) => s.earned).length ?? 0;
  return (
    <div className="wrap pb-6 pt-10 sm:pt-14">
      <h1 className="page-title">护照。</h1>
      <p className="lede">每完成一个里程碑，护照上就会盖一枚印章。有一枚是隐藏的，线索在首页。</p>
      <div className="card mt-8 bg-gradient-to-b from-chart/[.05] to-transparent px-6 py-7 sm:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
          <span className="font-art text-[26px]">南京飞新加坡 学习护照</span>
          <span className="font-code text-base font-semibold tracking-wider text-muted">
            {earned} / {stamps?.length ?? 16}
          </span>
        </div>
        {isLoading || !stamps ? <p className="py-10 text-center text-muted">正在翻开护照…</p> : <StampGrid stamps={stamps} />}
      </div>
    </div>
  );
}
