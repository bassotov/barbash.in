"use client";

import { useState } from "react";
import css from "./boards.module.css";

type Board = { id: string; name: string; about: string };

/**
 * The boards themselves, not pictures of them: pointing at a month works. Each is a page of its own in public/, shown
 * from the top as if through a window. It does not scroll inside, so it never catches a scroll meant for this page.
 */
export function Boards({ boards }: { boards: Board[] }) {
  const [shown, setShown] = useState(boards[0]);
  // A board that was open stays loaded.
  const [opened, setOpened] = useState([boards[0].id]);

  const show = (board: Board) => {
    setShown(board);
    setOpened((now) => (now.includes(board.id) ? now : [...now, board.id]));
  };

  return (
    <div className={css.boards}>
      <div className={css.people} role="group" aria-label="Whose year">
        {boards.map((board) => (
          <button key={board.id} type="button" aria-pressed={board === shown} onClick={() => show(board)}>
            {board.name}
          </button>
        ))}
      </div>
      <p className={css.about} aria-live="polite">
        <b>{shown.name}</b> {shown.about}
      </p>
      <div className={css.window}>
        {boards
          .filter(({ id }) => opened.includes(id))
          .map(({ id, name }) => (
            <iframe
              key={id}
              src={`/wrapped-skill/${id}.html`}
              title={`${name}’s board`}
              hidden={id !== shown.id}
              loading="lazy"
              scrolling="no"
              // The link under it opens the whole board, where the keyboard can use all of it.
              tabIndex={-1}
            />
          ))}
      </div>
      <a className={css.whole} href={`/wrapped-skill/${shown.id}.html`} target="_blank">
        See all of {shown.name}’s year
      </a>
    </div>
  );
}
