import * as monaco from 'monaco-editor/esm/vs/editor/editor.api.js'
import 'monaco-editor/esm/vs/basic-languages/python/python.contribution.js'
import { loader } from '@monaco-editor/react'
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'

// By default @monaco-editor/react fetches Monaco from a CDN at runtime.
// Self-hosting it via the local package instead removes that third-party
// runtime dependency, so the editor keeps working offline and on networks
// that block jsdelivr. Only the editor core and Python's tokenizer are
// imported (rather than the full `monaco-editor` barrel) to avoid pulling
// in every one of Monaco's 100+ bundled languages; add more
// `basic-languages/<lang>/<lang>.contribution` imports here as languages
// are added.
self.MonacoEnvironment = {
  getWorker() {
    return new EditorWorker()
  },
}

loader.config({ monaco })
