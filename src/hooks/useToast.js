import { useState, useRef, useCallback } from 'react';

export function useToast() {
  const [msg,  setMsg]  = useState('');
  const [show, setShow] = useState(false);
  const timer = useRef(null);

  const toast = useCallback((message) => {
    clearTimeout(timer.current);
    setMsg(message);
    setShow(true);
    timer.current = setTimeout(() => setShow(false), 2800);
  }, []);

  return { msg, show, toast };
}
