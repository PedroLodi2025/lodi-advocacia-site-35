#!/usr/bin/env bash
#
# Executa os testes reais das regras do Firestore no Firebase Emulator Suite.
#
# Requisitos:
#   - Node.js 22 LTS (npm e npx disponíveis)
#   - OpenJDK 21+ (Firebase CLI 15 exige Java 21 ou superior)
#   - firebase-tools e @firebase/rules-unit-testing instalados localmente (devDependencies)
#
# O JDK é procurado em $JAVA_HOME ou, por padrão, em ~/.local/share/jvm/openjdk-21.
# Nenhuma variável global do sistema é alterada: o ambiente é definido apenas
# para o processo deste script.
#
# Projeto utilizado: demo-lodi-advocacia (exclusivamente fictício).
# Porta padrão do Firestore Emulator: 8085 (ver firebase.json).

set -euo pipefail

JAVA_DIR="${JAVA_HOME:-$HOME/.local/share/jvm/openjdk-21}"

if [ ! -x "$JAVA_DIR/bin/java" ]; then
  echo "ERRO: Java não encontrado em '$JAVA_DIR'." >&2
  echo "Instale o OpenJDK 21 (ver docs/S2-B-FIX-seguranca.md) ou defina JAVA_HOME." >&2
  exit 1
fi

export JAVA_HOME="$JAVA_DIR"
export PATH="$JAVA_HOME/bin:$PATH"

JAVA_MAJOR="$("$JAVA_HOME/bin/java" -version 2>&1 | sed -n 's/.*version "\([0-9][0-9]*\).*/\1/p' | head -n 1)"
if [ -z "${JAVA_MAJOR:-}" ] || [ "$JAVA_MAJOR" -lt 21 ]; then
  echo "ERRO: Java 21 ou superior é obrigatório (detectado: ${JAVA_MAJOR:-desconhecido})." >&2
  exit 1
fi

echo "Usando Java $JAVA_MAJOR em $JAVA_HOME"

exec npx firebase emulators:exec \
  --project demo-lodi-advocacia \
  --only firestore \
  "node --import tsx --test-reporter spec --test tests/firestore-rules.emulator.test.ts"