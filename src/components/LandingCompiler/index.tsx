import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';

import styles from './styles.module.css';

const PLAYGROUND_URL = 'https://betteriutinfoaix.github.io/AlgoCompiler/';
const REPO_URL = 'https://github.com/BetterIUTInfoAix/AlgoCompiler';

export default function LandingCompiler(): ReactNode {
  return (
    <section className={styles.compiler}>
      <div className={styles.compilerInner}>
        <div className={styles.compilerIcon}>
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M10 8l6 4-6 4V8z" />
          </svg>
        </div>
        <Heading as="h2" className={styles.compilerTitle}>
          Le compilateur est là
        </Heading>
        <p className={styles.compilerDescription}>
          <strong>AlgoCompiler</strong> exécute ton fichier <code>.algo</code>{' '}
          directement et le traduit en Python — dans le navigateur sans rien
          installer, ou en ligne de commande.
        </p>
        <div className={styles.compilerTeaser}>
          <code className={styles.compilerCode}>
            <span className={styles.compilerPrompt}>$</span> algo run bonjour.algo
          </code>
          <span className={styles.compilerOutput}>
            Bonjour !
          </span>
        </div>
        <div className={styles.compilerCta}>
          <Link
            className="button button--primary button--lg"
            href={PLAYGROUND_URL}
            target="_blank"
            rel="noopener noreferrer">
            Essayer dans le navigateur
          </Link>
          <Link
            className="button button--outline button--lg"
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer">
            Installer la CLI
          </Link>
        </div>
        <p className={styles.compilerNote}>
          Erreurs localisées en français (ligne, colonne, aide) ; le Python
          généré produit le même affichage que l'exécution.
        </p>
      </div>
    </section>
  );
}
