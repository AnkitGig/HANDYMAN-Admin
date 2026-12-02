import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export const ConfirmDialog = ({ title = 'Please confirm', message, onConfirm, onCancel, busy = false, error = '' }) => (
  <Modal title={title} onClose={() => !busy && onCancel()}>
    <p className="text-sm text-slate-600">{message}</p>
    {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{error}</p>}
    <div className="mt-5 flex justify-end gap-3">
      <Button variant="light" onClick={onCancel} disabled={busy}>Cancel</Button>
      <Button onClick={onConfirm} disabled={busy}>{busy ? 'Processing…' : 'Confirm'}</Button>
    </div>
  </Modal>
);
