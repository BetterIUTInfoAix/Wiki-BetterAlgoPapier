import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';

import CodeWindow from '@site/src/components/CodeWindow';
import syntax from '@site/src/components/CodeWindow/syntax.module.css';

import styles from './styles.module.css';

type Channel = {
  name: string;
  description: string;
  href: string;
};

const channels: Channel[] = [
  {
    name: 'Marketplace VSCode',
    description: 'Installation en un clic depuis VSCode.',
    href: 'https://marketplace.visualstudio.com/items?itemName=betteriutinfoaix.better-algo-papier',
  },
  {
    name: 'Open VSX',
    description: 'Pour VSCodium et autres éditeurs compatibles.',
    href: 'https://open-vsx.org/extension/betteriutinfoaix/better-algo-papier',
  },
  {
    name: 'Fichier .vsix',
    description: 'Installation manuelle, hors ligne.',
    href: 'https://github.com/BetterIUTInfoAix/BetterAlgoPapier/releases/latest',
  },
];

export default function LandingExtension(): ReactNode {
  return (
    <section className={styles.extension}>
      <div className={styles.extensionInner}>
        <div className={styles.extensionText}>
          <Heading as="h2" className={styles.extensionTitle}>
            L'extension VSCode
          </Heading>
          <p className={styles.extensionDescription}>
            Coloration syntaxique, auto-complétion, snippets et indentation
            automatique. Tous les exemples du wiki collent directement dans
            l'extension.
          </p>
          <div className={styles.extensionChannels}>
            {channels.map((ch) => (
              <Link
                key={ch.name}
                href={ch.href}
                className={styles.channel}>
                <span className={styles.channelName}>{ch.name}</span>
                <span className={styles.channelDescription}>
                  {ch.description}
                </span>
              </Link>
            ))}
          </div>
          <Link
            className="button button--primary button--lg"
            to="/extension/installation">
            Installer l'extension
          </Link>
        </div>
        <div className={styles.extensionVisual}>
          <CodeWindow filename="moyenne.algo">
            <span className={syntax.keyword}>algorithme</span> moyenne
            {'\n'}
            <span className={syntax.keyword}>debut</span>
            {'\n'}
            <span className={syntax.keyword}>declarer</span> notes : <span className={syntax.type}>tableau_de</span> [<span className={syntax.number}>30</span>] <span className={syntax.type}>reel</span>;
            {'\n'}
            <span className={syntax.keyword}>declarer</span> note : <span className={syntax.type}>reel</span>;
            {'\n'}
            <span className={syntax.keyword}>declarer</span> somme : <span className={syntax.type}>reel</span>;
            {'\n'}
            somme {'<-'} <span className={syntax.number}>0</span>;
            {'\n'}
            <span className={syntax.keyword}>pour</span> (i <span className={syntax.keyword}>variant_de</span> <span className={syntax.number}>0</span> <span className={syntax.keyword}>a</span> <span className={syntax.number}>29</span>) <span className={syntax.keyword}>faire</span>
            {'\n'}
            {"    "}<span className={syntax.function}>saisir</span> (note);
            {'\n'}
            {"    "}notes[i] {'<-'} note;
            {'\n'}
            {"    "}somme {'<-'} somme + note;
            {'\n'}
            <span className={syntax.keyword}>ffaire</span>
            {'\n'}
            <span className={syntax.function}>afficher</span> (somme / <span className={syntax.function}>taille</span> (notes));
            {'\n'}
            <span className={syntax.keyword}>fin</span>
          </CodeWindow>
        </div>
      </div>
    </section>
  );
}
