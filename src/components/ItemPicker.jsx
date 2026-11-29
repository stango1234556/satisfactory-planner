import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";

// Matches every typed word against the name (so "mod fr" finds Modular Frame).
function matches(name, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const text = name.toLowerCase();
  return words.every((word) => text.includes(word));
}

/**
 * Searchable item picker with icons. `options` is [{ id, name }].
 * Type to filter, arrow keys to move, Enter to pick, Esc to close.
 */
export default function ItemPicker({ value, options, onChange, label = "Item" }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const current = options.find((option) => option.id === value);

  const filtered = useMemo(
    () => (query ? options.filter((option) => matches(option.name, query)) : options),
    [options, query]
  );

  // Close when clicking anywhere else.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Keep the highlighted option in view.
  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const openList = () => {
    setQuery("");
    setActive(Math.max(0, options.findIndex((option) => option.id === value)));
    setOpen(true);
  };

  const pick = (option) => {
    if (option) onChange(option.id);
    setOpen(false);
  };

  const onKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(filtered.length - 1, index + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(0, index - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      pick(filtered[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="item-picker" ref={rootRef}>
      <button
        type="button"
        className="item-picker-button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openList())}
      >
        <Icon id={value} size={22} />
        <span className="item-picker-name">{current?.name ?? "Choose…"}</span>
        <span aria-hidden="true" className="item-picker-caret">▾</span>
      </button>
      {open && (
        <div className="item-picker-pop">
          <input
            autoFocus
            className="item-picker-search"
            placeholder="Search…"
            aria-label={`Search ${label.toLowerCase()}`}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
          />
          <ul className="item-picker-list" role="listbox" ref={listRef}>
            {filtered.length === 0 && <li className="item-picker-empty">No matches</li>}
            {filtered.map((option, index) => (
              <li
                key={option.id}
                role="option"
                aria-selected={option.id === value}
                className={index === active ? "active" : undefined}
                onPointerEnter={() => setActive(index)}
                onPointerDown={(event) => {
                  event.preventDefault();
                  pick(option);
                }}
              >
                <Icon id={option.id} size={22} />
                {option.name}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
