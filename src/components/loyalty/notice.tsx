import { CheckCircle2, CircleAlert } from "lucide-react";

export type NoticeData = { tone: "ok" | "error"; text: string; key: number };

/** Mensagem de feedback anunciada para leitores de tela (aria-live). Sempre presente no DOM. */
export function Notice({ notice }: { notice: NoticeData | null }) {
  return (
    <div className="loyalty-live" role="status" aria-live="polite">
      {notice && (
        <p key={notice.key} className={`loyalty-notice loyalty-notice-${notice.tone}`}>
          {notice.tone === "ok" ? (
            <CheckCircle2 aria-hidden="true" />
          ) : (
            <CircleAlert aria-hidden="true" />
          )}
          <span>{notice.text}</span>
        </p>
      )}
    </div>
  );
}
