/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string;
  readonly VITE_APP_VERSION: string;
  readonly VITE_MYSPA_WEBSITE_URL: string;
  readonly VITE_FRANCHISE_APPLY_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
