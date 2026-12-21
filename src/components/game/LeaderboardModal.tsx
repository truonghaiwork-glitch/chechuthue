"use client";
import Image from "next/image";
import { IconTrophy } from "@/components/ui/Icons";
import { charIconSrc } from "./chars";
import { playerKey, type LeaderboardEntry } from "./leaderboard";

type Props = {
  entries: LeaderboardEntry[];
  loading: boolean;
  currentPlayerName: string;
  onClose: () => void;
};

function rankBadgeClass(rank: number) {
  if (rank === 1) return "border-brown bg-yellow text-brown shadow-sticker-sm";
  if (rank === 2) return "border-brown/60 bg-silver text-brown";
  if (rank === 3) return "border-brown/60 bg-bronze text-brown";
  return "border-brown/15 bg-paper text-brown-soft";
}

export default function LeaderboardModal({ entries, loading, currentPlayerName, onClose }: Props) {
  const meKey = playerKey(currentPlayerName);
  const visible = entries.slice(0, 50);
  const myIndex = meKey ? entries.findIndex((e) => e.id === meKey) : -1;
  const myEntry = myIndex >= 0 ? entries[myIndex] : null;
  const showPinnedMe = myEntry && myIndex >= visible.length;

  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center bg-brown-deep/65 p-4"
      onPointerDown={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Bảng xếp hạng Chút Bay"
        data-leaderboard-modal
        onPointerDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        className="flex max-h-[86%] w-full max-w-[312px] animate-[game-pop_.34s_cubic-bezier(.34,1.56,.64,1)] flex-col rounded-card-lg border-[3px] border-brown bg-cream px-4 pb-4 pt-5 text-center shadow-sticker-lg"
      >
        <div className="mx-auto -mt-11 mb-1.5 flex size-14 shrink-0 items-center justify-center rounded-full border-[3px] border-brown bg-yellow text-brown shadow-sticker-sm">
          <IconTrophy size={24} strokeWidth={2.2} />
        </div>

        <h3 className="font-display text-[23px] font-bold leading-none text-red-deep">
          Bảng xếp hạng
        </h3>
        <p className="mt-1 text-[12px] font-medium text-brown-soft">
          {visible.length > 0 ? `Top kỷ lục Chút Bay · ${visible.length} người chơi` : "Top kỷ lục Chút Bay"}
        </p>

        <div
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="mt-3 max-h-[min(320px,46svh)] min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y px-0.5 [-webkit-overflow-scrolling:touch]"
        >
          {loading && visible.length === 0 ? (
            <div className="rounded-card-sm border border-brown/12 bg-paper/75 px-3 py-8 text-[13px] font-medium text-brown-soft">
              Đang tải bảng xếp hạng
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-card-sm border border-brown/12 bg-paper/75 px-4 py-7 text-[13px] font-medium leading-relaxed text-brown-soft">
              Chưa có kỷ lục nào
              <br />
              Nhập tên và bay thử một lượt nhé
            </div>
          ) : (
            <ol className="flex flex-col gap-1.5 pb-2 pt-0.5 text-left">
              {visible.map((entry, idx) => {
                const rank = idx + 1;
                const isMe = !!meKey && entry.id === meKey;
                return (
                  <li
                    key={entry.id}
                    className={`flex items-center gap-2 rounded-2xl border px-2.5 py-2 transition-colors ${
                      isMe
                        ? "border-brown bg-yellow/35 shadow-sticker-sm"
                        : rank === 1
                          ? "border-brown/30 bg-paper"
                          : "border-brown/12 bg-paper/75"
                    }`}
                  >
                    <span
                      className={`tabular grid size-7 shrink-0 place-items-center rounded-full border text-[13px] font-black leading-none ${rankBadgeClass(
                        rank
                      )}`}
                    >
                      {rank}
                    </span>

                    <span className="flex size-8 shrink-0 items-end justify-center overflow-hidden rounded-full border border-brown/25 bg-cream">
                      <Image
                        src={charIconSrc(entry.char)}
                        unoptimized
                        alt=""
                        width={32}
                        height={32}
                        className="size-7 translate-y-0.5 object-contain"
                      />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="truncate text-[14px] font-semibold leading-tight text-brown">
                          {entry.name}
                        </span>
                        {isMe && (
                          <span className="shrink-0 rounded-md bg-red-deep px-1.5 py-0.5 text-[12px] font-semibold leading-none text-cream">
                            Bạn
                          </span>
                        )}
                      </div>
                      {entry.tasted > 0 && (
                        <p className="text-[12px] text-brown-soft">
                          Nếm <span className="tabular font-bold text-brown">{entry.tasted}/20</span> vị chè
                        </p>
                      )}
                    </div>

                    <span
                      className={`tabular shrink-0 font-display text-[21px] font-black leading-none ${
                        rank === 1 ? "text-red-deep" : "text-brown"
                      }`}
                    >
                      {entry.score}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {showPinnedMe && myEntry && (
          <div className="mt-2 flex items-center justify-between rounded-xl border-2 border-brown bg-yellow/40 px-3 py-1.5 text-[12.5px] font-extrabold text-brown">
            <span className="truncate">
              Hạng <span className="tabular font-black text-red-deep">#{myIndex + 1}</span> · {myEntry.name}
            </span>
            <span className="tabular font-display text-[17px] font-black text-red-deep">{myEntry.score}</span>
          </div>
        )}

        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="mt-3 inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-full bg-red-deep px-4 text-[15px] font-bold text-cream shadow-sticker transition-[transform,filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown active:translate-y-[2px] active:scale-[0.98]"
        >
          Quay lại
        </button>
      </div>
    </div>
  );
}
