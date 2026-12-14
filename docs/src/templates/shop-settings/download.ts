import { shopName, type Backup } from './data';
import { backupFileName } from './records';

// downloadBackup saves a backup as a file in the browser. The example's file
// holds only a short note; an app downloads the real backup from its server.
export function downloadBackup(b: Backup): string {
  const name = backupFileName(shopName, b);
  const text = JSON.stringify({ shop: shopName, backup: b.id, at: b.at, note: 'example file' }, null, 2);
  const url = URL.createObjectURL(new Blob([text], { type: 'application/octet-stream' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return name;
}
