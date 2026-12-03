/**
 * Boutons du compilateur AlgoCompiler sous un bloc ` ```algo `.
 *
 * - Exécuter : lance le programme avec les entrées `saisir` du champ Entrées.
 *
 * Le compilateur (WASM) n'est chargé qu'au premier clic (`loadAlgo`).
 * Toute sortie est rendue comme texte : jamais de HTML venu du compilateur.
 */
import {useId, useRef, useState, type ReactNode} from 'react';
import clsx from 'clsx';

import {loadAlgo, type AlgoModule} from './loader';
import {
  hasSaisir,
  isMissingInput,
  parseInputs,
  parseRunResult,
} from './protocol';

import styles from './styles.module.css';

type Panel =
  | {kind: 'idle'}
  | {kind: 'loading'}
  | {kind: 'output'; text: string}
  | {kind: 'error'; text: string};

const LOAD_ERROR =
  'Impossible de charger le compilateur. Vérifie ta connexion puis réessaie.';
const EMPTY_OUTPUT = "(aucune sortie : le programme n'a rien affiché)";

function seed(): number {
  return Date.now() % 4294967296;
}

export default function AlgoRunner({
  source,
  runnable,
}: {
  source: string;
  runnable: boolean;
}): ReactNode {
  const [panel, setPanel] = useState<Panel>({kind: 'idle'});
  const [inputs, setInputs] = useState('');
  const [inputNeeded, setInputNeeded] = useState(false);
  const inputsRef = useRef<HTMLTextAreaElement>(null);
  const inputsId = useId();
  const withInputs = runnable && hasSaisir(source);
  const loading = panel.kind === 'loading';

  /** Charge le compilateur puis applique `action` ; gère l'échec du chargement. */
  async function withCompiler(action: (algo: AlgoModule) => Panel): Promise<void> {
    setPanel({kind: 'loading'});
    let algo: AlgoModule;
    try {
      algo = await loadAlgo();
    } catch {
      setPanel({kind: 'error', text: LOAD_ERROR});
      return;
    }
    setPanel(action(algo));
  }

  function run(): Promise<void> {
    return withCompiler((algo) => {
      const result = parseRunResult(
        algo.run_algo(source, JSON.stringify(parseInputs(inputs)), seed()),
      );
      if (result.ok) {
        setInputNeeded(false);
        return {kind: 'output', text: result.output || EMPTY_OUTPUT};
      }
      if (isMissingInput(result)) {
        setInputNeeded(true);
        inputsRef.current?.focus();
      }
      return {kind: 'error', text: result.rendered};
    });
  }

  return (
    <div className={styles.runner}>
      <div className={styles.toolbar}>
        {runnable && (
          <button
            type="button"
            className={clsx('button button--primary button--sm', styles.button)}
            onClick={run}
            disabled={loading}>
            Exécuter
          </button>
        )}
      </div>

      {withInputs && (
        <div className={styles.inputs}>
          <label htmlFor={inputsId} className={styles.inputsLabel}>
            Entrées (une par ligne, dans l’ordre des <code>saisir</code>)
          </label>
          <textarea
            id={inputsId}
            ref={inputsRef}
            className={clsx(styles.inputsField, inputNeeded && styles.needed)}
            rows={2}
            spellCheck={false}
            value={inputs}
            onChange={(event) => setInputs(event.target.value)}
          />
        </div>
      )}

      <div aria-live="polite">
        {panel.kind === 'loading' && (
          <p className={styles.status}>Chargement du compilateur…</p>
        )}
        {panel.kind === 'output' && (
          <pre className={clsx(styles.panel, styles.output)}>{panel.text}</pre>
        )}
        {panel.kind === 'error' && (
          <pre className={clsx(styles.panel, styles.error)}>{panel.text}</pre>
        )}
      </div>
    </div>
  );
}
