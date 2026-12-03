import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Heading from '@theme/Heading';

import CodeWindow from '@site/src/components/CodeWindow';
import syntax from '@site/src/components/CodeWindow/syntax.module.css';

import styles from './styles.module.css';

/**
 * Exemple algo coloré à la main (spans) — léger, pas de dépendance Prism.
 * Rendu garanti, accessible, responsive.
 */
function AlgoExample(): ReactNode {
  return (
    <div role="img" aria-label="Exemple d'algorithme">
      <CodeWindow filename="bonjour.algo">
        <span className={syntax.comment}>{"// Mon premier algorithme"}</span>
        {'\n'}
        <span className={syntax.keyword}>algorithme</span> bonjour
        {'\n'}
        <span className={syntax.keyword}>debut</span>
        {'\n'}
        <span className={syntax.keyword}>declarer</span> prenom : <span className={syntax.type}>string</span>;
        {'\n'}
        <span className={syntax.function}>afficher</span> (<span className={syntax.string}>"Ton prénom ? "</span>);
        {'\n'}
        <span className={syntax.function}>saisir</span> (prenom);
        {'\n'}
        <span className={syntax.function}>afficher</span> (<span className={syntax.string}>"Enchanté, "</span> + prenom);
        {'\n'}
        <span className={syntax.keyword}>fin</span>
      </CodeWindow>
    </div>
  );
}

export default function LandingHero(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={styles.hero}>
      <div className={styles.heroInner}>
        <div className={styles.heroText}>
          <Heading as="h1" className={styles.heroTitle}>
            {siteConfig.title}
          </Heading>
          <p className={styles.heroTagline}>
            L'algorithmique sur papier, claire et progressive, pour les L1 de
            l'IUT d'Aix. Sans jargon inutile, sans pièges cachés.
          </p>
          <div className={styles.heroCta}>
            <Link className="button button--primary button--lg" to="/intro">
              Commencer le parcours
            </Link>
            <Link
              className="button button--outline button--lg"
              to="/extension/installation">
              Installer l'extension
            </Link>
          </div>
        </div>
        <div className={styles.heroCode}>
          <AlgoExample />
        </div>
      </div>
    </header>
  );
}
