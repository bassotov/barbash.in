import type { Month } from "./data";

type TableProps = { caption: string; months: (Month & { story?: string })[] };

/** The tiles for screen readers. */
export function Table({ caption, months }: TableProps) {
  return (
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Sessions</th>
            <th scope="col">Reps</th>
            <th scope="col">Best set</th>
            <th scope="col">Best day</th>
            <th scope="col">Milestone</th>
          </tr>
        </thead>
        <tbody>
          {months.map(({ name, sessions, reps, bestSet, bestDay, story }) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{sessions}</td>
              <td>{Math.floor(reps)}</td>
              <td>{bestSet}</td>
              <td>{Math.floor(bestDay)}</td>
              <td>{story}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
