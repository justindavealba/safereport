import { useState, useEffect, useRef } from 'react';

export function useNotifPanel() {
  const [open, setOpen]   = useState(false);
  const [tick, setTick]   = useState(0);
  const panelRef          = useRef(null);
  const btnRef            = useRef(null);

  const toggle  = () => setOpen(o => !o);
  const close   = () => setOpen(false);
  const refresh = () => setTick(t => t + 1);

  useEffect(() => {
    const handleClick = (e) => {
      if (
        open &&
        panelRef.current && !panelRef.current.contains(e.target) &&
        btnRef.current   && !btnRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [open]);

  return { open, toggle, close, refresh, panelRef, btnRef, tick };
}
