import { ArrowRight, Check, Download, LogOut, ShieldCheck } from 'lucide-react';
import { Modal } from './ui';

export function SaveAndExitModal({
  mode,
  filename,
  onCancel,
  onDownloadAgain,
  onContinue,
}: {
  mode: 'signout' | 'leave';
  filename: string;
  onCancel: () => void;
  onDownloadAgain: () => void;
  onContinue: () => void;
}) {
  return (
    <Modal
      title={mode === 'signout' ? 'Before you sign out' : 'Before you leave'}
      description="Your workspace is saved automatically in this browser — and we made you a copy."
      onClose={onCancel}
      narrow
      footer={
        <>
          <button className="btn btn-outline" onClick={onDownloadAgain}>
            <Download /> Download again
          </button>
          <button className="btn btn-primary" onClick={onContinue}>
            {mode === 'signout' ? <LogOut /> : <ArrowRight />}
            {mode === 'signout' ? 'Sign out' : 'Leave workspace'}
          </button>
        </>
      }
    >
      <div className="exit-safe">
        <span className="exit-safe-check"><Check /></span>
        <h3>Your backup is downloading.</h3>
        <p>
          Look in your Downloads folder for <b className="exit-safe-file">{filename}</b>.
        </p>
        <div className="exit-safe-steps">
          <div><span>1</span><p><b>Keep the file safe.</b><em>Move it to Documents or a cloud folder.</em></p></div>
          <div><span>2</span><p><b>Come back any time.</b><em>Open SalonPulse and choose “Restore from a backup”.</em></p></div>
          <div><span>3</span><p><b>Nothing is lost.</b><em>Your work also stays in this browser until you clear it.</em></p></div>
        </div>
        <p className="exit-safe-hint">
          <ShieldCheck /> The file contains your clients, bookings, services, payments and settings.
        </p>
      </div>
    </Modal>
  );
}
