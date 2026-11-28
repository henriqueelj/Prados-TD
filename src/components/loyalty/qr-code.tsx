import qrcode from "qrcode-generator";
import { useMemo } from "react";

/** QR em SVG (biblioteca qrcode-generator), sobre fundo branco para leitura segura. */
export function QrCode({
  value,
  label,
  className,
}: {
  value: string;
  label: string;
  className?: string;
}) {
  const svg = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(value);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  }, [value]);
  return (
    <span
      className={className ? `qr-code ${className}` : "qr-code"}
      role="img"
      aria-label={label}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
