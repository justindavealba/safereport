import { forwardRef } from 'react';
import { notifDB } from '../data/db.js';

const NotifPanel = forwardRef(function NotifPanel({ userId, onRefresh }, ref) {
  const notifs = notifDB.getAll().filter(n => n.userId === userId);

  const handleRead = (id) => {
    notifDB.markRead(id);
    onRefresh();
  };

  const handleAll = () => {
    notifDB.markAllRead(userId);
    onRefresh();
  };

  return (
    <div className="notif-panel" ref={ref}>
      <div className="np-header">
        <h3>Notifications</h3>
        <button className="btn btn-ghost btn-sm" onClick={handleAll}>
          Mark all read
        </button>
      </div>
      <div className="notif-list">
        {notifs.length === 0
          ? <div className="notif-empty">No notifications yet</div>
          : notifs.map(n => (
              <div
                key={n.id}
                className={`notif-item${n.read ? '' : ' unread'}`}
                onClick={() => handleRead(n.id)}
              >
                <p>{n.message}</p>
                <div className="notif-time">{n.time}</div>
              </div>
            ))
        }
      </div>
    </div>
  );
});

export default NotifPanel;
