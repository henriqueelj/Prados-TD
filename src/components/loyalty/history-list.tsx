import type { Entry } from "@/lib/loyalty/ledger";
import { formatDate, signedPoints } from "@/lib/loyalty/format";
import { maskCode } from "@/lib/loyalty/rules";

export function HistoryList({ entries }: { entries: Entry[] }) {
  return (
    <section className="loyalty-block" aria-labelledby="history-title">
      <h2 id="history-title" className="loyalty-h2">
        Histórico
      </h2>
      {entries.length === 0 ? (
        <p className="loyalty-empty">Nenhum movimento ainda.</p>
      ) : (
        <ul className="loyalty-history">
          {entries.map((entry) => (
            <li key={entry.id} data-type={entry.type}>
              <span className="history-points">{signedPoints(entry)}</span>
              <span>
                <strong>{entry.type === "purchase" ? "Compra" : "Resgate"}</strong>
                {entry.example && <em> (exemplo)</em>}
                <small>
                  {formatDate(entry.at)} · {maskCode(entry.code)}
                </small>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
