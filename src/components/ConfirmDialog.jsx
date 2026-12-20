/* eslint-disable react/prop-types, react-refresh/only-export-components */
import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Modal } from './ui';

const ConfirmContext = createContext(null);

/**
 * Promise-based confirmation dialog, replacing window.confirm:
 *   const confirm = useConfirm();
 *   if (await confirm({ title: 'Delete?', confirmLabel: 'Delete', danger: true })) …
 */
export function ConfirmProvider({ children }) {
  const [options, setOptions] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback(
    (opts) =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setOptions(opts);
      }),
    []
  );

  const close = (result) => {
    resolver.current?.(result);
    resolver.current = null;
    setOptions(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={Boolean(options)}
        onClose={() => close(false)}
        title={options?.title || 'Are you sure?'}
        size="sm"
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => close(false)}>
              {options?.cancelLabel || 'Cancel'}
            </button>
            <button
              type="button"
              className={options?.danger ? 'btn-danger' : 'btn-primary'}
              onClick={() => close(true)}
            >
              {options?.confirmLabel || 'Confirm'}
            </button>
          </>
        }
      >
        <p className="text-sm text-stone-600">{options?.message}</p>
      </Modal>
    </ConfirmContext.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmContext);
