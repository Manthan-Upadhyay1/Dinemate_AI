import Button from "../ui/Button";
import Modal from "../ui/Modal";

/** "Are you sure?" dialog shown before a record is deleted. */
export default function ConfirmDialog({ title, message, confirmLabel = "Delete", busy, onConfirm, onCancel }) {
  return (
    <Modal onClose={onCancel} labelledBy="confirm-title" panelClassName="max-w-sm">
      <div className="rounded-2xl border border-line bg-card p-6 shadow-[0_24px_48px_-12px_rgb(30_14_10/0.25)]">
        <h3 id="confirm-title" className="text-lg font-medium text-ink">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-ink-2">{message}</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onCancel} disabled={busy} data-autofocus>
            Keep it
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={busy}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
