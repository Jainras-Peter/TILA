import { useState } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../../../shared/utils/cx';
import { pendingTasks } from '../dashboard-data';

export function PendingTasks() {
  const [done, setDone] = useState<string[]>([]);
  const left = pendingTasks.length - done.length;

  function toggle(id: string) {
    setDone(done.includes(id) ? done.filter((item) => item !== id) : [...done, id]);
  }

  return (
    <section aria-labelledby="pending-tasks" className="card lg:col-span-2">
      <div className="flex items-baseline justify-between gap-3 px-6 pb-4 pt-5">
        <h2 id="pending-tasks" className="text-heading">Pending tasks</h2>
        <span className="text-label text-muted">{left ? `${left} left` : 'All done'}</span>
      </div>
      <ul>
        {pendingTasks.map((task) => (
          <li key={task.id} className="flex items-center gap-3.5 border-t px-6 py-3">
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5">
              <input type="checkbox" checked={done.includes(task.id)} onChange={() => toggle(task.id)} />
              <span>
                <strong className={cx('block', done.includes(task.id) && 'line-through')}>{task.title}</strong>
                <span className="text-label text-muted">{task.detail}</span>
              </span>
            </label>
            <Link to={task.to} aria-label={`${task.action}: ${task.title}`} className="text-action">{task.action}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
