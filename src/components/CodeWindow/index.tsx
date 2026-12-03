import type {ReactNode} from 'react';
import clsx from 'clsx';

import styles from './styles.module.css';

/**
 * Fenêtre de code partagée par la landing (exemples algo colorés à la main).
 *
 * Les trois pastilles « traffic light » des anciennes versions ont été
 * supprimées : trois points gris identiques n'apportaient aucune information.
 * La coloration syntaxique vient du module `syntax.module.css` voisin.
 */
export default function CodeWindow({
  filename,
  children,
  className,
}: {
  filename: string;
  children: ReactNode;
  className?: string;
}): ReactNode {
  return (
    <div className={clsx(styles.window, className)}>
      <div className={styles.header}>
        <span className={styles.filename}>{filename}</span>
      </div>
      <pre className={styles.pre}>
        <code>{children}</code>
      </pre>
    </div>
  );
}
