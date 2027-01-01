import type { ComponentProps } from "react";
import board from "@/components/fun/board/board.module.css";
import css from "./pull-ups.module.css";
import { VideoLink } from "./video-link";

/** The title of a year is the link to its video. */
export function Title(props: ComponentProps<typeof VideoLink>) {
  return (
    <div className={css.title}>
      <h1 className={board.heading}>
        <VideoLink {...props} />
      </h1>
    </div>
  );
}
