// Addresses of the pages whose text is in hi.js, es.js, pt.js and fr.js. They are apart from the
// text because every page needs them (language switcher, menus), while the text loads only on
// pages in that language. Changing one changes a live address: add a redirect in vercel.json.
// hubs: [slug, menu name]. features: English slug -> slug. tools: key -> slug.
export const SLUGS = {
  hi: {
    hubs: { features: ['features', 'Features'], tools: ['tools', 'Tools'], blog: ['blog', 'Blog'] },
    features: {
      'file-to-link': 'file-ka-link',
      'burn-link': 'ek-baar-khulne-wala-link',
      'download-limit': 'download-limit',
      'time-lock': 'time-lock-link',
      'file-request': 'file-mangwane-ka-link',
      'password-protection': 'link-par-password',
      'expiry-date': 'expire-hone-wala-link',
      'secure-zip': 'secure-zip',
      'upi-paid-links': 'upi-se-file-becho',
      'ai-suggestions': 'ai-se-file-ka-naam',
      'replace-file': 'file-badlo-link-wahi',
      'qr-code': 'file-ka-qr-code',
      'my-page': 'digital-business-card',
      'batch-qr': 'ek-saath-kai-qr-code',
      'send-a-secret': 'password-kaise-bheje'
    },
    tools: {
      voice: 'voice-recording-ka-link',
      zip: 'folder-ka-link-kaise-banaye',
      word: 'word-file-ka-link',
      excel: 'excel-file-ka-link',
      share: 'online-file-share-kaise-kare',
      view: 'private-file-share',
      qr: 'pdf-ka-qr-code-kaise-banaye',
      menuqr: 'restaurant-menu-qr-code',
      html: 'html-file-ka-link'
    }
  },
  es: {
    hubs: { features: ['funciones', 'Funciones'], tools: ['herramientas', 'Herramientas'], blog: ['blog', 'Blog'] },
    features: {
      'file-to-link': 'archivo-a-enlace',
      'burn-link': 'enlace-de-un-solo-uso',
      'download-limit': 'limite-de-descargas',
      'time-lock': 'enlace-con-fecha-de-apertura',
      'file-request': 'solicitud-de-archivos',
      'password-protection': 'enlace-con-contrasena',
      'expiry-date': 'enlace-que-caduca',
      'secure-zip': 'zip-con-contrasena',
      'ai-suggestions': 'sugerencias-con-ia',
      'replace-file': 'cambiar-archivo-mismo-enlace',
      'qr-code': 'codigo-qr-para-archivos',
      'my-page': 'tarjeta-digital-con-qr',
      'batch-qr': 'generar-varios-codigos-qr',
      'send-a-secret': 'enviar-contrasena-segura'
    },
    tools: {
      voice: 'grabar-nota-de-voz-online',
      zip: 'compartir-carpeta-con-link',
      word: 'word-a-link',
      excel: 'excel-a-link',
      share: 'compartir-archivos-online',
      view: 'compartir-archivos-de-forma-segura',
      qrgen: 'generador-de-codigos-qr',
      menuqr: 'codigo-qr-para-menu',
      html: 'subir-archivo-html-online',
      password: 'poner-contrasena-a-pdf'
    }
  },
  pt: {
    hubs: { features: ['recursos', 'Recursos'], tools: ['ferramentas', 'Ferramentas'], blog: ['blog', 'Blog'] },
    features: {
      'file-to-link': 'arquivo-em-link',
      'burn-link': 'link-de-uso-unico',
      'download-limit': 'limite-de-downloads',
      'time-lock': 'link-com-abertura-programada',
      'file-request': 'pedido-de-arquivos',
      'password-protection': 'link-com-senha',
      'expiry-date': 'link-que-expira',
      'secure-zip': 'zip-com-senha',
      'ai-suggestions': 'sugestoes-com-ia',
      'replace-file': 'trocar-arquivo-mesmo-link',
      'qr-code': 'qr-code-para-arquivos',
      'my-page': 'cartao-de-visita-digital',
      'batch-qr': 'gerar-varios-qr-codes',
      'send-a-secret': 'enviar-senha-com-seguranca'
    },
    tools: {
      voice: 'gravar-audio-online',
      zip: 'compartilhar-pasta-por-link',
      word: 'word-em-link',
      excel: 'excel-em-link',
      share: 'compartilhar-arquivos-online',
      view: 'compartilhar-arquivos-com-seguranca',
      qrgen: 'gerador-de-qr-code',
      menuqr: 'qr-code-para-cardapio',
      html: 'hospedar-arquivo-html',
      password: 'colocar-senha-em-pdf'
    }
  },
  fr: {
    hubs: { features: ['fonctionnalites', 'Fonctionnalités'], tools: ['outils', 'Outils'], blog: ['blog', 'Blog'] },
    features: {
      'file-to-link': 'fichier-en-lien',
      'burn-link': 'lien-a-usage-unique',
      'download-limit': 'limite-de-telechargements',
      'time-lock': 'lien-a-ouverture-programmee',
      'file-request': 'demande-de-fichiers',
      'password-protection': 'lien-avec-mot-de-passe',
      'expiry-date': 'lien-qui-expire',
      'secure-zip': 'zip-avec-mot-de-passe',
      'ai-suggestions': 'suggestions-ia',
      'replace-file': 'remplacer-fichier-meme-lien',
      'qr-code': 'qr-code-pour-fichier',
      'my-page': 'carte-de-visite-numerique',
      'batch-qr': 'generer-plusieurs-qr-codes',
      'send-a-secret': 'envoyer-mot-de-passe-securise'
    },
    tools: {
      voice: 'enregistrer-note-vocale-en-ligne',
      zip: 'partager-un-dossier-par-lien',
      word: 'word-en-lien',
      excel: 'excel-en-lien',
      share: 'partager-des-fichiers-en-ligne',
      view: 'partage-de-fichiers-securise',
      qrgen: 'generateur-de-qr-code',
      menuqr: 'qr-code-menu-restaurant',
      html: 'heberger-un-fichier-html',
      password: 'proteger-un-pdf-par-mot-de-passe'
    }
  }
};
