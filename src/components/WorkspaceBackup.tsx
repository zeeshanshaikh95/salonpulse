import { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { useSalon } from '../store';

type DownloadProps = {
  label?: string;
  className?: string;
  onDownloaded?: (filename: string) => void;
};

export function DownloadBackupButton({
  label = 'Download backup',
  className = 'btn btn-outline',
  onDownloaded,
}: DownloadProps) {
  const { downloadWorkspace, toast } = useSalon();

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        const result = downloadWorkspace();
        toast('Backup downloaded. Keep this file somewhere safe.');
        onDownloaded?.(result.filename);
      }}
    >
      <Download /> {label}
    </button>
  );
}

type RestoreProps = {
  label?: string;
  className?: string;
  onRestored?: () => void;
};

export function RestoreBackupButton({
  label = 'Restore from a backup',
  className = 'btn btn-outline',
  onRestored,
}: RestoreProps) {
  const { restoreWorkspace, toast } = useSalon();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <input
        ref={input}
        type="file"
        accept=".json,.salonpulse,.salonpulse.json,application/json"
        className="backup-file-input"
        aria-label="Choose a SalonPulse backup file"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          const text = await file.text();
          const result = restoreWorkspace(text);
          event.target.value = '';
          if (!result.ok) {
            setError(result.error ?? 'That backup could not be opened.');
            return;
          }
          setError(null);
          toast(`Workspace restored${result.summary ? `: ${result.summary}` : '.'}`);
          onRestored?.();
        }}
      />
      <button type="button" className={className} onClick={() => input.current?.click()}>
        <Upload /> {label}
      </button>
      {error && (
        <p className="backup-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
