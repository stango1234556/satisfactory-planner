import { useCallback, useMemo, useReducer } from "react";

const LIMIT = 200;

function reducer(state, action) {
  switch (action.type) {
    // A normal edit: becomes one undo step.
    case "commit":
      if (action.value === state.present) return state;
      return {
        past: [...state.past, state.present].slice(-LIMIT),
        present: action.value,
        future: [],
      };
    // A live preview (e.g. mid-drag) that should not create an undo step.
    case "preview":
      return { ...state, present: action.value };
    // Finish a preview: record the state from before it started.
    case "checkpoint":
      if (action.before === state.present) return state;
      return {
        past: [...state.past, action.before].slice(-LIMIT),
        present: state.present,
        future: [],
      };
    case "undo":
      if (!state.past.length) return state;
      return {
        past: state.past.slice(0, -1),
        present: state.past.at(-1),
        future: [state.present, ...state.future],
      };
    case "redo":
      if (!state.future.length) return state;
      return {
        past: [...state.past, state.present],
        present: state.future[0],
        future: state.future.slice(1),
      };
    default:
      return state;
  }
}

export function useHistory(initial) {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    past: [],
    present: typeof initial === "function" ? initial() : initial,
    future: [],
  }));

  const commit = useCallback((value) => dispatch({ type: "commit", value }), []);
  const preview = useCallback((value) => dispatch({ type: "preview", value }), []);
  const checkpoint = useCallback((before) => dispatch({ type: "checkpoint", before }), []);
  const undo = useCallback(() => dispatch({ type: "undo" }), []);
  const redo = useCallback(() => dispatch({ type: "redo" }), []);

  return useMemo(
    () => ({
      value: state.present,
      commit,
      preview,
      checkpoint,
      undo,
      redo,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
    }),
    [state, commit, preview, checkpoint, undo, redo]
  );
}
