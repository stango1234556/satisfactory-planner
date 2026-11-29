import { useState } from "react";

// Saved entries live in localStorage under their own key, so they survive a
// refresh (unlike the work in progress, which a refresh clears on purpose).
function readList(storageKey) {
  try {
    const list = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(list) ? list.filter((entry) => entry && entry.id && entry.name) : [];
  } catch {
    return [];
  }
}

function writeList(storageKey, list) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(list));
    return true;
  } catch {
    return false; // storage full or blocked
  }
}

const when = (time) =>
  new Date(time).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/**
 * A named list of saved snapshots. `getData()` returns what to save;
 * `onLoad(data)` restores one. `noun` is "plan" or "layout".
 */
export default function SavedLibrary({ storageKey, noun, getData, onLoad, suggestedName = "" }) {
  const [list, setList] = useState(() => readList(storageKey));
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const update = (next) => {
    if (writeList(storageKey, next)) {
      setList(next);
      return true;
    }
    setMessage("Couldn't save: browser storage is full or blocked.");
    return false;
  };

  const save = (event) => {
    event.preventDefault();
    const finalName = (name.trim() || suggestedName || `My ${noun}`).slice(0, 60);
    const existing = list.find((entry) => entry.name.toLowerCase() === finalName.toLowerCase());
    if (existing && !window.confirm(`Replace the saved ${noun} "${existing.name}"?`)) return;
    const entry = { id: existing?.id ?? `${Date.now()}`, name: finalName, savedAt: Date.now(), data: getData() };
    const next = [entry, ...list.filter((other) => other.id !== entry.id)];
    if (update(next)) {
      setName("");
      setMessage(`Saved "${finalName}"`);
    }
  };

  const remove = (entry) => {
    if (window.confirm(`Delete the saved ${noun} "${entry.name}"?`)) update(list.filter((other) => other.id !== entry.id));
  };

  return (
    <div className="saved-library">
      <form className="saved-form" onSubmit={save}>
        <input
          aria-label={`Name for this ${noun}`}
          placeholder={suggestedName || `Name this ${noun}`}
          value={name}
          maxLength={60}
          onChange={(event) => setName(event.target.value)}
        />
        <button type="submit" className="button secondary">
          Save
        </button>
      </form>
      {message && <p className="muted saved-message">{message}</p>}
      {list.length === 0 ? (
        <p className="muted">No saved {noun}s yet. Saved ones stay after a refresh.</p>
      ) : (
        <ul className="saved-list">
          {list.map((entry) => (
            <li key={entry.id}>
              <button
                type="button"
                className="saved-open"
                title={`Open "${entry.name}"`}
                onClick={() => {
                  onLoad(entry.data);
                  setMessage(`Opened "${entry.name}"`);
                }}
              >
                <span className="saved-name">{entry.name}</span>
                <span className="muted">{when(entry.savedAt)}</span>
              </button>
              <button
                type="button"
                className="icon-button"
                title={`Delete "${entry.name}"`}
                aria-label={`Delete ${entry.name}`}
                onClick={() => remove(entry)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
