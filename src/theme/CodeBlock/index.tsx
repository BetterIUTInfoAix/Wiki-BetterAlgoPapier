/**
 * Swizzle wrap de `CodeBlock` (réputé `safe`) — ajoute sous chaque bloc
 * ` ```algo ` les boutons du compilateur AlgoCompiler (`AlgoRunner`).
 *
 * Les autres langages sont rendus tels quels. Le bloc d'origine reste
 * intact (coloration, bouton copier) ; la meta ` ```algo norun ` masque
 * le bouton Exécuter (voir CONTRIBUTING.md).
 */
import type {ReactNode} from 'react';
import CodeBlock from '@theme-original/CodeBlock';
import type {Props} from '@theme/CodeBlock';

import AlgoRunner from '@site/src/components/AlgoRunner';
import {isRunnable} from '@site/src/components/AlgoRunner/protocol';

export default function CodeBlockWithAlgoRunner(props: Props): ReactNode {
  const {children, className, metastring} = props;
  if (className !== 'language-algo' || typeof children !== 'string') {
    return <CodeBlock {...props} />;
  }
  return (
    <>
      <CodeBlock {...props} />
      <AlgoRunner source={children} runnable={isRunnable(metastring)} />
    </>
  );
}
