/// <reference types="vite/client" />

/** Versão do package.json, injetada no build (vite.config.ts). */
declare const __APP_VERSION__: string
/** Commit (7 caracteres) que gerou o build; "local" fora do CI. */
declare const __COMMIT_SHA__: string

interface ImportMetaEnv {
  /** Base da API SGS do Banco Central (variável do repositório no CI). */
  readonly VITE_BCB_API_URL?: string
}
