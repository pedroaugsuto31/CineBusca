import Form from "next/form";
import { MAX_QUERY_LENGTH } from "@/lib/search-params";
import { SearchIcon } from "./icons";

type SearchFormProps = {
  id: string;
  action: string;
  defaultValue?: string;
  placeholder: string;
  label: string;
  size?: "default" | "large";
  hiddenFields?: Record<string, string>;
};

export function SearchForm({
  id,
  action,
  defaultValue = "",
  placeholder,
  label,
  size = "default",
  hiddenFields,
}: SearchFormProps) {
  const large = size === "large";

  return (
    <Form action={action} role="search" className="relative w-full">
      {hiddenFields &&
        Object.entries(hiddenFields).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <SearchIcon
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted ${
          large ? "left-5 size-5" : "left-3.5 size-[18px]"
        }`}
      />
      <input
        key={defaultValue}
        id={id}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        maxLength={MAX_QUERY_LENGTH}
        autoComplete="off"
        enterKeyHint="search"
        className={`w-full border border-white/10 bg-surface/80 text-fg placeholder:text-muted backdrop-blur-md transition-colors hover:border-white/20 focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 [&::-webkit-search-cancel-button]:hidden ${
          large
            ? "h-14 rounded-full pr-28 pl-13 text-base"
            : "h-11 rounded-xl pr-24 pl-10 text-[0.925rem]"
        }`}
      />
      <button
        type="submit"
        className={`absolute top-1/2 -translate-y-1/2 bg-accent font-semibold text-on-accent transition-colors hover:bg-accent-strong ${
          large
            ? "right-1.5 h-11 rounded-full px-5 text-sm"
            : "right-1 h-9 rounded-lg px-3.5 text-sm"
        }`}
      >
        Buscar
      </button>
    </Form>
  );
}
