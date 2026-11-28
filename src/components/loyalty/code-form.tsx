import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Campo de código (compra ou voucher). `initial` preenche o campo quando a URL traz o código. */
export function CodeForm({
  initial = "",
  label,
  action,
  placeholder = "PRD-XXXX-XXXX",
  onSubmit,
}: {
  initial?: string | undefined;
  label: string;
  action: string;
  placeholder?: string;
  onSubmit: (code: string) => void;
}) {
  const id = useId();
  const [value, setValue] = useState(initial);
  return (
    <form
      className="loyalty-code-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (value.trim()) onSubmit(value);
      }}
    >
      <Label htmlFor={id}>{label}</Label>
      <div>
        <Input
          id={id}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="loyalty-input"
        />
        <Button type="submit" variant="prados" size="pill" disabled={!value.trim()}>
          {action}
        </Button>
      </div>
    </form>
  );
}
