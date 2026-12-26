import type { FragranceId } from '../types/sillage';

export interface SillageDictionary {
  meta: {
    brand: string;
    brandOriginDesktop: string;
    brandOriginMobile: string;
    addressShort: string;
    addressStreet: string;
    addressFull: string;
    hoursDesktop: string;
    directLine: string;
    footerTagline: string;
    footerYear: string;
  };
  nav: {
    ariaLabel: string;
    home: string;
    experience: string;
    contact: string;
    reduceMotion: string;
    toggleMenuAria: string;
    skipToMain: string;
    footerAria: string;
    bannerAria: string;
  };
  seo: {
    home: { title: string; description: string };
    configurator: { title: string; description: string };
    tour: { title: string; description: string };
    contact: { title: string; description: string };
    productNamePrefix: string;
    productCategory: string;
    productDescriptionTemplate: string;
  };
  contextBanners: {
    home: {
      label: string;
      text: string;
    };
    configurator: {
      label: string;
      text: string;
    };
    tour: {
      label: string;
      text: string;
    };
    contact: {
      label: string;
      text: string;
    };
    dismiss: string;
    showGuide: string;
  };
  tooltips: {
    triggerAria: string;
    workbench3d: string;
    glassVessel: string;
    stopperMaterial: string;
    juiceTint: string;
    labelEngraving: string;
    detailMode: string;
    atelierHotspots: string;
    atelierControls: string;
    contactForm: string;
    offlineStorage: string;
    faqAndDemo: string;
  };
  home: {
    hero: {
      eyebrow: string;
      batch: string;
      headline: string;
      bodyDesktop: string;
      bodyMobile: string;
      ctaPrimary: string;
      ctaSecondary: string;
      specVesselLabel: string;
      specVesselValue: string;
      specStopperLabel: string;
      specStopperValue: string;
      specMacerationLabel: string;
      specMacerationValue: string;
    };
    stage: {
      titleDesktop: string;
      titleMobile: string;
      orbitHintDesktop: string;
      orbitHintMobile: string;
      loadingLabel: string;
      loadingPercent: string;
      fallbackBanner: string;
      fallbackBadge: string;
      previewLabel: string;
      tablistAria: string;
      tab3d: string;
      tabLoading: string;
      tabFallback: string;
      hudLoading: string;
      hudFallback: string;
      hudFovPrefix: string;
      hudYawPrefix: string;
      hudWebglSuffix: string;
      weakDeviceBanner: string;
      weakDeviceBadge: string;
    };
    history: {
      eyebrow: string;
      headline: string;
      plateCaption: string;
      imageAlt: string;
      paragraph1: string;
      paragraph2: string;
      stat1Value: string;
      stat1Label: string;
      stat2Value: string;
      stat2Label: string;
      stat3Value: string;
      stat3Label: string;
    };
    pyramid: {
      eyebrow: string;
      headline: string;
      tablistAria: string;
      topNotesLabel: string;
      heartNotesLabel: string;
      baseNotesLabel: string;
    };
    experiences: {
      eyebrow: string;
      headline: string;
      meta: string;
      card1Kicker: string;
      card1Badge: string;
      card1Title: string;
      card1Body: string;
      card1Spec: string;
      card1Cta: string;
      card2Kicker: string;
      card2Title: string;
      card2Body: string;
      card2ImageAlt: string;
      card2Cta: string;
    };
  };
  fragrances: Record<
    FragranceId,
    {
      tabDesktop: string;
      tabMobile: string;
      concentrationLine: string;
      title: string;
      description: string;
      topNotes: string;
      heartNotes: string;
      baseNotes: string;
    }
  >;
  experience: {
    eyebrow: string;
    title: string;
    tablistAria: string;
    tabConfiguratorDesktop: string;
    tabConfiguratorMobile: string;
    tabTourDesktop: string;
    tabTourMobile: string;
    modeSwitcherLabel: string;
    modeEssential: string;
    modeDetails: string;
  };
  configurator: {
    stageTitleDesktop: string;
    stageTitleMobile: string;
    stageStatesAria: string;
    stateReady: string;
    stateEmpty: string;
    stateLoading: string;
    engravingPreviewLabel: string;
    unengagedPlaceholder: string;
    emptyTitle: string;
    emptyBody: string;
    emptyActionBtn: string;
    loadingLabel: string;
    loadingPercent: string;
    drawerHeaderMobile: string;
    glassLabel: string;
    stopperLabel: string;
    juiceLabel: string;
    engravingLabel: string;
    engravingPlaceholder: string;
    volumeLabel: string;
    fragranceLabel: string;
    cameraResetBtn: string;
    autoRotateLabel: string;
    summaryTitle: string;
    summaryAccordLabel: string;
    summaryVesselLabel: string;
    summaryStopperLabel: string;
    summaryJuiceLabel: string;
    summaryEngravingLabel: string;
    totalLabel: string;
    btnUndo: string;
    btnRedo: string;
    btnSave: string;
    btnReset: string;
    btnExport: string;
    btnDownloadJson: string;
    btnCopyJson: string;
    btnToggleJson: string;
    btnImportJson: string;
    btnImportFile: string;
    saveNameLabel: string;
    saveNamePlaceholder: string;
    defaultSaveNamePrefix: string;
    jsonPanelTitle: string;
    jsonTextareaLabel: string;
    jsonTextareaPlaceholder: string;
    statusSaved: string;
    statusReset: string;
    statusUndone: string;
    statusRedone: string;
    statusExported: string;
    statusExportDownloaded: string;
    statusExportFallback: string;
    statusImported: string;
    statusLoadedDraft: string;
    statusDeletedDraft: string;
    importErrorSyntax: string;
    importErrorStructure: string;
    importErrorUnknownOption: string;
    importErrorEngravingLength: string;
    savedDraftsTitle: string;
    savedDraftsEmpty: string;
    savedDraftLoad: string;
    savedDraftDelete: string;
    telemetryFpsLabel: string;
    telemetryIdleLabel: string;
    telemetryCallsLabel: string;
    telemetryMemoryLabel: string;
    telemetryGeoShort: string;
    telemetryTexShort: string;
    currencySymbol: string;
    volumeUnit: string;
    fallbackNoWebglBanner: string;
    fallbackLowDeviceBanner: string;
    fallbackStaticBadge: string;
    glassOptions: {
      CLEAR: { desktop: string; mobile: string };
      AMBER: { desktop: string; mobile: string };
      SMOKED: { desktop: string; mobile: string };
      FROSTED: { desktop: string; mobile: string };
    };
    stopperOptions: {
      BRASS: { desktop: string; mobile: string };
      WOOD: { desktop: string; mobile: string };
      MATTE_BLACK: { desktop: string; mobile: string };
      GLASS: { desktop: string; mobile: string };
    };
    juiceOptions: {
      VERBENA: { desktop: string; mobile: string };
      AMBER: { desktop: string; mobile: string };
      CLEAR: { desktop: string; mobile: string };
    };
    volumeOptions: {
      '50': string;
      '100': string;
      '250': string;
    };
  };
  tour: {
    stageTitleDesktop: string;
    stageTitleMobile: string;
    viewportAria: string;
    panHintDesktop: string;
    panHintMobile: string;
    gyroEnableBtn: string;
    gyroActiveBtn: string;
    gyroDenied: string;
    gyroUnavailable: string;
    vrEnterBtn: string;
    vrExitBtn: string;
    vrUnavailableError: string;
    staticToggleBtn: string;
    panoramaToggleBtn: string;
    resetViewBtn: string;
    zoomInAria: string;
    zoomOutAria: string;
    fovPrefix: string;
    yawPrefix: string;
    texCapPrefix: string;
    fallbackNoWebglBanner: string;
    fallbackLowDeviceBanner: string;
    fallbackStaticHeading: string;
    hotspotNavAria: string;
    hotspotLabelPrefix: string;
    infoDrawerLabel: string;
    hotspotActiveSuffix: string;
    hotspotsCountSuffix: string;
    roomsAria: string;
    roomDirectoryHeading: string;
    openRoomBtn: string;
    rooms: {
      reception: {
        tabDesktop: string;
        tabMobile: string;
        badge: string;
        imageAlt: string;
        hotspots: {
          '1': { title: string; desc: string };
          '2': { title: string; desc: string };
          '3': { title: string; desc: string };
        };
      };
      assembly: {
        tabDesktop: string;
        tabMobile: string;
        badge: string;
        imageAlt: string;
        hotspots: {
          '1': { title: string; desc: string };
          '2': { title: string; desc: string };
          '3': { title: string; desc: string };
        };
      };
      salon: {
        tabDesktop: string;
        tabMobile: string;
        badge: string;
        imageAlt: string;
        hotspots: {
          '1': { title: string; desc: string };
          '2': { title: string; desc: string };
          '3': { title: string; desc: string };
        };
      };
    };
  };
  contact: {
    eyebrow: string;
    headline: string;
    intro: string;
    addressLabel: string;
    hoursLabel: string;
    directLineLabel: string;
    noticeTitle: string;
    noticeBody: string;
    formTitle: string;
    previewErrorBtn: string;
    nameLabel: string;
    namePlaceholder: string;
    nameError: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailError: string;
    subjectLabel: string;
    subjects: string[];
    messageLabel: string;
    messagePlaceholder: string;
    messageError: string;
    submitBtn: string;
    feedbackError: string;
    feedbackSuccess: string;
  };
  fallbacks: {
    viewportAria: string;
    viewportKeyboardHint: string;
    stageHeadingSr: string;
    optionsHeadingSr: string;
    tourStageHeadingSr: string;
    coordinatesHeadingSr: string;
    heroFlaconAlt: string;
    heroPlateLabel: string;
    configuredFlaconAlt: string;
    configuredFlaconLabel: string;
  };
  pwa: {
    statusRegionAria: string;
    statusOnline: string;
    statusOffline: string;
    offlineBannerTitle: string;
    offlineBannerBody: string;
    offlineVaultCountSuffix: string;
    updateBannerLabel: string;
    updateBannerText: string;
    updateReloadBtn: string;
    updateDismissBtn: string;
    quotaBannerLabel: string;
    quotaBannerText: string;
    quotaDismissBtn: string;
    installBtn: string;
    installBtnAria: string;
    installIosBtn: string;
    iosModalTitle: string;
    iosModalStep1: string;
    iosModalStep2: string;
    iosModalClose: string;
    storageTitle: string;
    storagePersistenceLabel: string;
    storagePersistenceGranted: string;
    storagePersistenceBestEffort: string;
    storagePersistenceUnknown: string;
    storageUsageLabel: string;
    storageQuotaUnavailable: string;
    storageSavedSuffix: string;
    storageCacheNote: string;
    storageLimitChromium: string;
    storageLimitSafari: string;
    storageLimitPrivate: string;
  };
  guide: {
    eyebrow: string;
    title: string;
    tutorialsTitle: string;
    tutorialConfigurator: {
      title: string;
      actionLabel: string;
      steps: string[];
    };
    tutorialTour: {
      title: string;
      actionLabel: string;
      steps: string[];
    };
    faqTitle: string;
    faqItems: Array<{ id: string; question: string; answer: string }>;
    demoLockNote: string;
    demoLockBtn: string;
    demoScript: {
      title: string;
      subtitle: string;
      totalDuration: string;
      copyBtn: string;
      copiedStatus: string;
      resetBtn: string;
      completedPrefix: string;
      segments: Array<{
        id: string;
        timeRange: string;
        title: string;
        cue: string;
        actionLabel: string;
        target: 'home' | 'configurator' | 'tour' | 'contact';
      }>;
    };
  };
}

export const EN_DICTIONARY: SillageDictionary = {
  meta: {
    brand: 'Sillage',
    brandOriginDesktop: 'Paris · Est. 1928',
    brandOriginMobile: 'Paris',
    addressShort: '14 Rue des Archives, 75004 Paris · By appointment',
    addressStreet: '14 Rue des Archives',
    addressFull: '14 Rue des Archives, 75004 Paris, France',
    hoursDesktop: 'Tuesday – Saturday, 10:30 – 19:00',
    directLine: '+33 1 42 78 00 19 · atelier@sillage-parfums.example',
    footerTagline: 'Maison Indépendante',
    footerYear: 'Rue des Archives · 1928',
  },
  nav: {
    ariaLabel: 'Primary navigation',
    home: 'Home',
    experience: 'Experience',
    contact: 'Contact',
    reduceMotion: 'Reduce motion',
    toggleMenuAria: 'Toggle navigation menu',
    skipToMain: 'Skip to main content',
    footerAria: 'Footer navigation',
    bannerAria: 'View guide',
  },
  seo: {
    home: {
      title: 'Sillage Paris — Bespoke Perfumery & 3D Flacon Atelier',
      description:
        'Shape your numbered celadon apothecary flacon in 3D, explore signature botanical accords, or tour our Rue des Archives compounding room in Paris.',
    },
    configurator: {
      title: '3D Bottle Configurator — Sillage Bespoke Perfumery',
      description:
        'Customize glass tint, turned ebony or brass stopper, extrait juice hue, and archival paper engraving in real time on our interactive 3D workbench.',
    },
    tour: {
      title: 'Parisian Atelier Tour — Sillage Rue des Archives',
      description:
        'Step inside the Sillage Rue des Archives reception, assembly bench, and fitting salon to inspect precision scales and maceration vessels.',
    },
    contact: {
      title: 'Private Appointments & Contact — Sillage Paris Atelier',
      description:
        'Request a private consultation, bespoke flacon commission, or archival formulation fitting at 14 Rue des Archives in Paris.',
    },
    productNamePrefix: 'Sillage Bespoke Apothecary Flacon',
    productCategory: 'Bespoke Perfumery',
    productDescriptionTemplate:
      'Numbered borosilicate apothecary flacon configured with custom glass vessel, turned stopper, extrait juice, and hand-set archival paper label.',
  },
  contextBanners: {
    home: {
      label: 'Workbench Overview',
      text: 'Drag the 3D apothecary flacon to inspect refraction, compare the three house formulations below, or launch the full configurator and atelier tour.',
    },
    configurator: {
      label: '3D Bottle Configurator',
      text: 'Customize glass, stopper, juice tint, and archival label engraving in Essential mode, or switch to Details for volume sizing, accord pairing, and saved drafts.',
    },
    tour: {
      label: 'Atelier Tour',
      text: 'Explore the three Rue des Archives rooms using the room rail and select numbered markers to read the perfumer’s studio notes.',
    },
    contact: {
      label: 'Private Appointments',
      text: 'Submit an inquiry for a Rue des Archives fitting or bespoke flacon commission. All validation and recording stay local in this demonstration.',
    },
    dismiss: 'Hide guide',
    showGuide: 'Show view guide',
  },
  tooltips: {
    triggerAria: 'Show help explanation',
    workbench3d:
      'Drag anywhere inside the graphite stage to orbit around the flacon. Scroll or pinch to zoom. Switch tabs below the stage to preview loading and static fallback modes.',
    glassVessel:
      'Clear shows raw juice luminosity; Amber filters warm amber light; Smoked deepens silhouette contrast; Frosted diffuses UV with celadon satin.',
    stopperMaterial:
      'Brushed brass patinates over time, turned dark wood brings warmth, matte black obsidian feels architectural, and ground glass seals flush.',
    juiceTint:
      'Reflects natural maceration pigment: Pale Verbena (citrus-herbal), Amber Resin (labdanum & oakmoss), or Clear Extrait.',
    labelEngraving:
      'Typeset in uppercase monospace up to 18 characters and rendered in real time onto the curved cotton-stock flacon label.',
    detailMode:
      'Essential keeps the focused 4-step bespoke flow. Details unlocks bottle capacity (50/100/250 ml), house accord pairing, and saved archival drafts.',
    atelierHotspots:
      'Click, tap, or Tab between numbered markers inside the 360° room view to inspect equipment, storage temperature, and archival notes.',
    atelierControls:
      'Drag anywhere to pan 360°, use Arrow keys when focused, or toggle optional Gyroscope tilt (permission required) and static room plates.',
    contactForm:
      'Use "Preview form error" to test validation states, or fill in all fields to record a local simulated appointment request.',
    offlineStorage:
      'Saved studies stay in your browser’s IndexedDB ledger offline. Cache quota and persistence rules depend on your browser and whether the app is installed to the Home Screen.',
    faqAndDemo:
      'Follow the step-by-step studio tutorials, expand the FAQ answers, or switch to Details mode to access the 3-minute prospect presentation script.',
  },
  home: {
    hero: {
      eyebrow: '01 / Atelier & Object',
      batch: 'Batch 2026',
      headline: 'Architecture of Scent, Cast in Celadon Glass',
      bodyDesktop:
        'A bespoke 3D perfumery workbench. Shape your numbered apothecary flacon in real time or step inside our Rue des Archives compounding room.',
      bodyMobile:
        'A bespoke 3D perfumery workbench. Shape your numbered apothecary flacon or step inside our Rue des Archives laboratory.',
      ctaPrimary: 'Design your bottle',
      ctaSecondary: 'Visit the atelier',
      specVesselLabel: 'Vessel',
      specVesselValue: '100 ml Celadon',
      specStopperLabel: 'Stopper',
      specStopperValue: 'Turned Ebony',
      specMacerationLabel: 'Maceration',
      specMacerationValue: '60 Days',
    },
    stage: {
      titleDesktop: 'Workbench 3D · Warm Graphite',
      titleMobile: '3D Workbench',
      orbitHintDesktop: 'Interactive Orbit · Drag to inspect refraction',
      orbitHintMobile: 'Drag to orbit · 100 ml',
      loadingLabel: 'Calibrating glass shaders',
      loadingPercent: '74%',
      fallbackBanner: 'WebGL unavailable — Displaying archival studio plate',
      fallbackBadge: 'Static Mode',
      previewLabel: 'Scene state preview',
      tablistAria: '3D stage preview states',
      tab3d: '3D Scene',
      tabLoading: 'Loading',
      tabFallback: 'No-WebGL',
      hudLoading: 'LOADING ASSETS · 74% · 1.8 MB',
      hudFallback: 'NO-WEBGL FALLBACK · STATIC PLATE',
      hudFovPrefix: 'FOV',
      hudYawPrefix: 'YAW',
      hudWebglSuffix: 'WEBGL 2.0',
      weakDeviceBanner: 'Low-power device detected — Displaying archival studio plate',
      weakDeviceBadge: 'Eco Plate',
    },
    history: {
      eyebrow: '02 / House History',
      headline: 'Formulated by Weight, Never by Trend',
      plateCaption: 'Plate IV — Raw botanicals, Grasse & Florence',
      imageAlt:
        'Raw iris root, bergamot peel, frankincense resin, and cedarwood shavings on warm paper',
      paragraph1:
        'Founded in 1928 on Rue des Archives, Sillage operates as an independent compounding apothecary. Each extrait is weighed on brass balances, macerated in pale celadon borosilicate glass to shield delicate esters from light, and bottled only when the accord settles.',
      paragraph2:
        'Our digital workbench extends that discipline: rather than hiding behind ornament, it lets collectors inspect glass thickness, stopper grain, and raw ingredient provenance before a single drop is poured.',
      stat1Value: '94',
      stat1Label: 'Archived Botanicals',
      stat2Value: '30%',
      stat2Label: 'Peak Extrait Density',
      stat3Value: '1928',
      stat3Label: 'Rue des Archives',
    },
    pyramid: {
      eyebrow: '03 / Olfactory Pyramid',
      headline: 'Three Signature Formulations',
      tablistAria: 'Select fragrance formulation',
      topNotesLabel: '01 · Top Notes / Volatile',
      heartNotesLabel: '02 · Heart Notes / Core',
      baseNotesLabel: '03 · Base Notes / Sillage',
    },
    experiences: {
      eyebrow: '04 / Interactive Experiences',
      headline: 'Two Ways to Enter Sillage',
      meta: 'Real-time WebGL · Desktop & Mobile',
      card1Kicker: 'Experience I · Object',
      card1Badge: '360° Inspector',
      card1Title: 'The 3D Bottle Configurator',
      card1Body:
        'Select glass tint from pale celadon to smoked flint, test ebony or brushed brass stoppers, and typeset your own archival paper label with custom batch numbering.',
      card1Spec: '50 ml · 100 ml · 250 ml Flacon',
      card1Cta: 'Design your bottle',
      card2Kicker: 'Experience II · Space',
      card2Title: 'Visit the Atelier',
      card2Body:
        'Walk our Rue des Archives compounding room, inspect maceration vessels, and read the master perfumer’s notes.',
      card2ImageAlt:
        'Sillage Parisian apothecary atelier with glass tincture bottles and stone workbench',
      card2Cta: 'Visit the atelier',
    },
  },
  fragrances: {
    cedre: {
      tabDesktop: 'No. 01 Cèdre Blanc',
      tabMobile: '01 Cèdre',
      concentrationLine: 'Eau de Parfum · 22% · Batch 26-A',
      title: 'No. 01 — Cèdre Blanc',
      description:
        'Dry architectural timber cooled by Florentine iris and bitter green citrus rind.',
      topNotes: 'Calabrian Bergamot, Crushed Angelica Seed, Green Mandarin',
      heartNotes: 'Florentine Iris Pallida, White Cedarwood, Clary Sage',
      baseNotes: 'Somali Frankincense, Haitian Vetiver, Grey Ambergris',
    },
    sauge: {
      tabDesktop: 'No. 02 Terre de Sauge',
      tabMobile: '02 Sauge',
      concentrationLine: 'Extrait de Parfum · 30% · Batch 26-B',
      title: 'No. 02 — Terre de Sauge',
      description:
        'Herbaceous Dalmatian sage anchored in damp oakmoss and dark labdanum resin.',
      topNotes: 'Bitter Petitgrain, Pink Peppercorn, Cardamom Pod',
      heartNotes: 'Wild Dalmatian Sage, Violet Leaf, Roasted Cypress',
      baseNotes: 'Oakmoss Absolute, Labdanum Resin, Smoked Birch',
    },
    iris: {
      tabDesktop: 'No. 03 Iris Pâle',
      tabMobile: '03 Iris',
      concentrationLine: 'Eau de Parfum · 20% · Batch 26-C',
      title: 'No. 03 — Iris Pâle',
      description:
        'Powdery orris butter aged three years, lifted by white grapefruit and ambrette seed.',
      topNotes: 'White Grapefruit Zest, Coriander Seed, Neroli',
      heartNotes: 'Orris Butter 15%, Sambac Jasmine, Heliotrope',
      baseNotes: 'Sandalwood Mysore, Ambrette Seed, Benzoin Siam',
    },
  },
  experience: {
    eyebrow: '01 / Interactive Studio',
    title: 'Experience Sillage',
    tablistAria: 'Experience mode',
    tabConfiguratorDesktop: '01 · Bottle Configurator',
    tabConfiguratorMobile: '01 Configurator',
    tabTourDesktop: '02 · Atelier Tour',
    tabTourMobile: '02 Atelier Tour',
    modeSwitcherLabel: 'Studio Depth',
    modeEssential: 'Essential',
    modeDetails: 'Details',
  },
  configurator: {
    stageTitleDesktop: '3D Flacon Stage · Warm Graphite',
    stageTitleMobile: '3D Flacon',
    stageStatesAria: 'Configurator stage state',
    stateReady: 'Ready',
    stateEmpty: 'Empty',
    stateLoading: 'Loading',
    engravingPreviewLabel: 'Engraving Preview',
    unengagedPlaceholder: 'UNENGRAVED',
    emptyTitle: 'No vessel selected',
    emptyBody: 'Choose glass, stopper, and juice tint to preview',
    emptyActionBtn: 'Restore default vessel',
    loadingLabel: 'Updating glass shader',
    loadingPercent: '68%',
    drawerHeaderMobile: 'Configuration Drawer',
    glassLabel: '01 · Glass Vessel',
    stopperLabel: '02 · Stopper Material',
    juiceLabel: '03 · Juice Tint',
    engravingLabel: '04 · Label Engraving (Max 18)',
    engravingPlaceholder: 'RUE DES ARCHIVES',
    volumeLabel: '05 · Vessel Volume',
    fragranceLabel: '06 · House Accord',
    cameraResetBtn: 'Reset view',
    autoRotateLabel: 'Turntable',
    summaryTitle: 'Bespoke Specification Summary',
    summaryAccordLabel: 'Accord',
    summaryVesselLabel: 'Glass',
    summaryStopperLabel: 'Stopper',
    summaryJuiceLabel: 'Juice',
    summaryEngravingLabel: 'Engraving',
    totalLabel: 'Indicative Total',
    btnUndo: 'Undo',
    btnRedo: 'Redo',
    btnSave: 'Save',
    btnReset: 'Reset',
    btnExport: 'Export',
    btnDownloadJson: 'Download .json',
    btnCopyJson: 'Copy JSON',
    btnToggleJson: 'JSON Exchange',
    btnImportJson: 'Import JSON',
    btnImportFile: 'Load .json file',
    saveNameLabel: 'Configuration Name',
    saveNamePlaceholder: 'e.g. Rue des Archives Study',
    defaultSaveNamePrefix: 'Bespoke Study',
    jsonPanelTitle: 'JSON Specification Import & Export',
    jsonTextareaLabel: 'Paste JSON specification to import',
    jsonTextareaPlaceholder: '{"glass":"FROSTED","stopper":"BRASS","juice":"VERBENA","engraving":"NOCTURNE","volumeMl":100,"fragranceId":"cedre"}',
    statusSaved: 'Saved to archival ledger',
    statusReset: 'Configuration restored to house default',
    statusUndone: 'Previous specification step restored',
    statusRedone: 'Specification change reapplied',
    statusExported: 'Specification copied (JSON)',
    statusExportDownloaded: 'Specification JSON downloaded',
    statusExportFallback: 'Specification JSON prepared in box below',
    statusImported: 'JSON specification imported',
    statusLoadedDraft: 'Archival draft restored',
    statusDeletedDraft: 'Archival draft removed',
    importErrorSyntax: 'Invalid JSON syntax. Verify braces, commas, and quotation marks.',
    importErrorStructure: 'Unrecognized specification object. Expected glass, stopper, and juice fields.',
    importErrorUnknownOption: 'Unsupported option token or volume in JSON specification.',
    importErrorEngravingLength: 'Engraving text in JSON exceeds the 18-character archival limit.',
    savedDraftsTitle: 'Saved Archival Configurations',
    savedDraftsEmpty: 'No saved configurations in local ledger yet.',
    savedDraftLoad: 'Load',
    savedDraftDelete: 'Delete',
    telemetryFpsLabel: 'FPS',
    telemetryIdleLabel: 'IDLE',
    telemetryCallsLabel: 'CALLS',
    telemetryMemoryLabel: 'MEM',
    telemetryGeoShort: 'G',
    telemetryTexShort: 'T',
    currencySymbol: '€',
    volumeUnit: 'ml',
    fallbackNoWebglBanner: 'WebGL unavailable — Displaying archival studio plate',
    fallbackLowDeviceBanner: 'Low-power hardware — Displaying archival studio plate',
    fallbackStaticBadge: 'Static Plate',
    glassOptions: {
      CLEAR: { desktop: 'Clear', mobile: 'Clear' },
      AMBER: { desktop: 'Amber', mobile: 'Amber' },
      SMOKED: { desktop: 'Smoked', mobile: 'Smoked' },
      FROSTED: { desktop: 'Frosted', mobile: 'Frosted' },
    },
    stopperOptions: {
      BRASS: { desktop: 'Brass', mobile: 'Brass' },
      WOOD: { desktop: 'Wood', mobile: 'Wood' },
      MATTE_BLACK: { desktop: 'Matte Black', mobile: 'Matte' },
      GLASS: { desktop: 'Glass', mobile: 'Glass' },
    },
    juiceOptions: {
      VERBENA: { desktop: 'Pale Verbena', mobile: 'Verbena' },
      AMBER: { desktop: 'Amber Resin', mobile: 'Amber' },
      CLEAR: { desktop: 'Clear Extrait', mobile: 'Clear' },
    },
    volumeOptions: {
      '50': '50 ml',
      '100': '100 ml',
      '250': '250 ml',
    },
  },
  tour: {
    stageTitleDesktop: '360° Atelier Panorama · Warm Graphite',
    stageTitleMobile: '360° Atelier',
    viewportAria:
      'Interactive 360 degree atelier panorama. Drag with mouse or touch, or use arrow keys to look around.',
    panHintDesktop: 'Drag or Arrow keys · 360° Panorama',
    panHintMobile: 'Swipe 360° · Tap pins',
    gyroEnableBtn: 'Gyroscope',
    gyroActiveBtn: 'Gyro On',
    gyroDenied: 'Motion sensor permission denied. Mouse and touch drag remain active.',
    gyroUnavailable: 'Gyroscope motion sensor is unavailable on this device.',
    vrEnterBtn: 'Enter VR',
    vrExitBtn: 'Exit VR',
    vrUnavailableError: 'Unable to start WebXR immersive VR session.',
    staticToggleBtn: 'Static Plates',
    panoramaToggleBtn: '360° View',
    resetViewBtn: 'Center View',
    zoomInAria: 'Zoom in view',
    zoomOutAria: 'Zoom out view',
    fovPrefix: 'FOV',
    yawPrefix: 'YAW',
    texCapPrefix: 'TEX',
    fallbackNoWebglBanner: 'WebGL unavailable — Showing static room gallery',
    fallbackLowDeviceBanner: 'Eco hardware mode — Showing static room gallery',
    fallbackStaticHeading: 'Static Atelier Room Gallery',
    hotspotNavAria: 'Room hotspots',
    hotspotLabelPrefix: 'Hotspot',
    infoDrawerLabel: 'Info Drawer',
    hotspotActiveSuffix: 'Active',
    hotspotsCountSuffix: 'Hotspots',
    roomsAria: 'Atelier rooms',
    roomDirectoryHeading: 'Three Rue des Archives Rooms',
    openRoomBtn: 'Inspect Room',
    rooms: {
      reception: {
        tabDesktop: '01 · Reception',
        tabMobile: 'Reception',
        badge: 'Room 01 · Reception',
        imageAlt: 'Sillage atelier reception room',
        hotspots: {
          '1': {
            title: 'Travertine Ledger Desk',
            desc: 'Every private consultation begins here with a hand-bound formulation ledger dating back to 1928, recording batch numbers and raw harvest origins.',
          },
          '2': {
            title: 'Celadon Archive Vitrine',
            desc: 'Light-filtering celadon glass vessels preserve volatile top notes at a constant 14°C.',
          },
          '3': {
            title: 'Formulation Drawers',
            desc: 'Ninety-four raw botanicals catalogued by harvest year, region, and extraction method.',
          },
        },
      },
      assembly: {
        tabDesktop: '02 · Assembly bench',
        tabMobile: 'Bench',
        badge: 'Room 02 · Assembly bench',
        imageAlt: 'Sillage Parisian apothecary assembly bench with glass tincture bottles',
        hotspots: {
          '1': {
            title: 'Brass Precision Scale',
            desc: 'Extrait concentrates are weighed to 0.01g accuracy before cold maceration in celadon borosilicate.',
          },
          '2': {
            title: 'Maceration Carboys',
            desc: 'Sixty-day resting vessels shielded from direct UV spectrum behind north-facing limestone shutters.',
          },
          '3': {
            title: 'Turned Stopper Rack',
            desc: 'Hand-finished Gabon ebony, unlacquered brass, and ground borosilicate stoppers fitted individually to each bottle neck.',
          },
        },
      },
      salon: {
        tabDesktop: '03 · Fitting salon',
        tabMobile: 'Salon',
        badge: 'Room 03 · Fitting salon',
        imageAlt: 'Sillage fitting salon with porcelain blotter table',
        hotspots: {
          '1': {
            title: 'Porcelain Blotter Table',
            desc: 'Evaluated in silence under north light across three evaporation intervals: 15 min, 2 hours, and 12 hours.',
          },
          '2': {
            title: 'Archival Type Specimen Press',
            desc: 'Each commissioned bottle label is hand-set and numbered in cold-pressed cotton stock.',
          },
          '3': {
            title: 'Stone Conditioning Alcove',
            desc: 'Filtered air chamber maintained at 45% relative humidity for clean olfactory comparison.',
          },
        },
      },
    },
  },
  contact: {
    eyebrow: '05 / Private Appointments',
    headline: 'Visit or Write to the Atelier',
    intro:
      'Private consultations, bespoke flacon commissions, and archival formulation requests are received by appointment.',
    addressLabel: 'Address',
    hoursLabel: 'Hours',
    directLineLabel: 'Direct Line & Ledger',
    noticeTitle: 'Demonstration Notice',
    noticeBody:
      'Sillage is a fictional perfumery showcase. Form submissions are validated locally for demonstration purposes; no personal data is transmitted.',
    formTitle: 'Inquiry Form',
    previewErrorBtn: 'Preview form error',
    nameLabel: 'Full Name',
    namePlaceholder: 'Camille Laurent',
    nameError: 'Please enter your full name.',
    emailLabel: 'Email Address',
    emailPlaceholder: 'camille@domain.example',
    emailError: 'Enter a valid email address (e.g. name@domain.com).',
    subjectLabel: 'Subject',
    subjects: [
      'Private Atelier Fitting',
      'Bespoke Flacon Commission',
      'Archival Formulation Inquiry',
    ],
    messageLabel: 'Message',
    messagePlaceholder: 'Preferred dates, fragrance interest, or bespoke engraving notes...',
    messageError: 'Please include a brief note for the atelier.',
    submitBtn: 'Send Inquiry',
    feedbackError: 'Please correct highlighted fields.',
    feedbackSuccess: 'Simulated inquiry recorded locally.',
  },
  fallbacks: {
    viewportAria: 'Interactive 3D Sillage apothecary flacon viewport. Use arrow keys to orbit and plus or minus to zoom.',
    viewportKeyboardHint: 'Keyboard: arrow keys orbit, + / - zoom',
    stageHeadingSr: '3D Apothecary Flacon Stage',
    optionsHeadingSr: 'Bespoke Flacon Specifications',
    tourStageHeadingSr: 'Atelier Room Panoramic View',
    coordinatesHeadingSr: 'Atelier Coordinates and Hours',
    heroFlaconAlt: 'Static archival photograph of the Sillage celadon flacon',
    heroPlateLabel: 'Archival Celadon Flacon Plate',
    configuredFlaconAlt: 'Configured Sillage flacon on warm graphite workbench',
    configuredFlaconLabel: 'Configured Sillage Flacon',
  },
  pwa: {
    statusRegionAria: 'Connectivity and application version status',
    statusOnline: 'Online',
    statusOffline: 'Offline',
    offlineBannerTitle: 'Offline Mode — Archival Ledger Ready',
    offlineBannerBody:
      'Network unavailable. App shell and locally saved IndexedDB flacon configurations remain accessible.',
    offlineVaultCountSuffix: 'saved locally in IndexedDB',
    updateBannerLabel: 'New Studio Version',
    updateBannerText:
      'An updated Sillage release is cached. Reload to apply without clearing your saved configurations.',
    updateReloadBtn: 'Update & Reload',
    updateDismissBtn: 'Later',
    quotaBannerLabel: 'Cache Storage Limit Reached',
    quotaBannerText:
      '3D asset cache quota reached capacity; oldest cached studio assets were evicted automatically. Your IndexedDB configurations remain preserved.',
    quotaDismissBtn: 'Dismiss',
    installBtn: 'Install App',
    installBtnAria: 'Install Sillage Atelier as an offline web app',
    installIosBtn: 'Install on iOS',
    iosModalTitle: 'Install Sillage on iPhone & iPad',
    iosModalStep1: '1. Tap the Share button in Safari toolbar.',
    iosModalStep2: '2. Scroll down and tap Add to Home Screen.',
    iosModalClose: 'Close',
    storageTitle: 'Offline Storage & Platform Limits',
    storagePersistenceLabel: 'Storage Policy',
    storagePersistenceGranted: 'Persistent',
    storagePersistenceBestEffort: 'Best-effort',
    storagePersistenceUnknown: 'Standard',
    storageUsageLabel: 'Quota Usage',
    storageQuotaUnavailable: 'Storage quota telemetry unavailable in this browser',
    storageSavedSuffix: 'saved studies available offline',
    storageCacheNote:
      'App shell is cached-first; 3D chunks and media use stale-while-revalidate (capped at 36 entries).',
    storageLimitChromium:
      'Chromium (Desktop / Android): Retains IndexedDB & caches across reloads until disk quota pressure or manual site-data reset.',
    storageLimitSafari:
      'Safari (iOS / macOS): Script-written IndexedDB and caches can be evicted after ~7 days without visits unless added to the Home Screen.',
    storageLimitPrivate:
      'Private / Incognito sessions: All offline caches and locally saved bottle studies are discarded when all private tabs close.',
  },
  guide: {
    eyebrow: '02 / Studio Reference & Guides',
    title: 'Tutorials, Atelier FAQ & Demo Script',
    tutorialsTitle: 'Interactive Studio Tutorials',
    tutorialConfigurator: {
      title: 'Tutorial I — Configure Your Bespoke Flacon',
      actionLabel: 'Open Configurator',
      steps: [
        '1. Select a Glass Vessel (Clear, Amber, Smoked, or Frosted) via radio controls to adjust real-time PBR refraction.',
        '2. Pair your Stopper Material (Brass, Wood, Matte Black, or Glass) and Extrait Juice Tint.',
        '3. Typeset up to 18 uppercase characters onto the curved cotton-stock label.',
        '4. Save your named study into the offline IndexedDB ledger, or use Undo/Redo and validated JSON export.',
      ],
    },
    tutorialTour: {
      title: 'Tutorial II — Explore the 360° Atelier Tour',
      actionLabel: 'Open Atelier Tour',
      steps: [
        '1. Drag with mouse/touch (or focus the viewport and use Arrow keys) to pan 360° around the room.',
        '2. Click or Tab to numbered hotspots (01–03) to center the camera and read perfumer bench notes.',
        '3. Switch between Reception, Assembly Bench, and Fitting Salon using the room rail.',
        '4. Toggle optional Gyroscope tilt, WebXR VR when supported, or switch to Static Room Plates anytime.',
      ],
    },
    faqTitle: 'Frequently Asked Questions',
    faqItems: [
      {
        id: 'webgl',
        question: 'Does the studio still work without WebGL or on low-power mobile devices?',
        answer:
          'Yes. Every 3D flacon and 360° panorama automatically detects unavailable WebGL or constrained hardware and falls back to high-contrast archival studio plates alongside full HTML controls and hotspot notes.',
      },
      {
        id: 'offline',
        question: 'Are my saved bespoke bottle configurations available offline?',
        answer:
          'Yes. Saved flacon studies persist locally in IndexedDB, and the application shell caches core routes for offline reload. Browser eviction policies (such as Safari 7-day unpinned limits) are disclosed transparently under Storage Limits.',
      },
      {
        id: 'json',
        question: 'Can I share or back up a bottle specification cleanly?',
        answer:
          'Open JSON Exchange in the configurator to copy or download your validated specification file, or paste/upload a JSON file to restore exact materials, volume, accord, and engraving.',
      },
      {
        id: 'privacy',
        question: 'Does the appointment inquiry form send personal data externally?',
        answer:
          'No. Sillage is an interactive showcase; all form validation runs locally in your browser without transmitting or storing personal records on remote servers.',
      },
    ],
    demoLockNote:
      'Switch Studio Depth to Details mode to reveal the timed 3-minute prospect presentation script.',
    demoLockBtn: 'Unlock in Details Mode',
    demoScript: {
      title: '3-Minute Prospect Presentation Script',
      subtitle: 'Structured walkthrough for live client or stakeholder demonstrations (Details Mode)',
      totalDuration: '3:00 Total',
      copyBtn: 'Copy Script',
      copiedStatus: '3-minute script copied to clipboard',
      resetBtn: 'Reset Checklist',
      completedPrefix: 'Completed',
      segments: [
        {
          id: 'intro',
          timeRange: '0:00 – 0:45',
          title: 'I · Editorial Identity & Demand-Driven 3D Hero',
          cue: 'Open on Home: highlight the Stitch warm-paper and graphite identity, drag the lazy-loaded 3D flacon (0 FPS idle overhead), scroll gently to showcase native GSAP reveals, and compare the 3 signature formulations.',
          actionLabel: 'Go to Home',
          target: 'home',
        },
        {
          id: 'configurator',
          timeRange: '0:45 – 1:45',
          title: 'II · Zero-Jank Configurator & Archival Persistence',
          cue: 'Switch Glass/Stopper/Juice and type a custom engraving to show imperative material updates with zero scene re-renders. Demonstrate Undo/Redo, Details mode pricing/volumes, named IndexedDB save, and validated JSON exchange.',
          actionLabel: 'Go to Configurator',
          target: 'configurator',
        },
        {
          id: 'tour',
          timeRange: '1:45 – 2:30',
          title: 'III · 360° Atelier Panorama & Hardware Fallbacks',
          cue: 'Open the Atelier Tour: pan across Reception, Assembly Bench, and Fitting Salon, step through numbered hotspots via keyboard or pointer, and toggle Static Plates to prove zero exclusive 3D-only information.',
          actionLabel: 'Go to Atelier Tour',
          target: 'tour',
        },
        {
          id: 'pwa',
          timeRange: '2:30 – 3:00',
          title: 'IV · Offline Readiness, Accessibility & Appointments',
          cue: 'Point out the live Online/Offline badge, Install App prompt, transparent Safari/Chromium storage limits, Reduce motion toggle, and conclude with local WCAG-validated form feedback on Contact.',
          actionLabel: 'Go to Contact',
          target: 'contact',
        },
      ],
    },
  },
};
