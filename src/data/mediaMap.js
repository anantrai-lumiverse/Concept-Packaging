export const MEDIA_ASSETS = {
  CP_PRODUCT_CARTON_ERECTOR_01: { file: 'cp-carton-erectors.jpg', w: 1280, h: 720 },
  CP_PRODUCT_CASE_PACKER_01: { file: 'cp-case-packers.jpg', w: 1280, h: 853 },
  CP_PRODUCT_CARTON_SEALER_01: { file: 'cp-carton-sealers.jpg', w: 1280, h: 960 },
  CP_PRODUCT_STRAPPING_01: { file: 'cp-strapping-machines.jpg', w: 1280, h: 960 },
  CP_PRODUCT_SHRINK_WRAP_01: { file: 'cp-shrink-wrapping.jpg', w: 1280, h: 960 },
  CP_PRODUCT_SLEEVE_APPLICATOR_01: { file: 'cp-shrink-sleeve-applicators.jpg', w: 1280, h: 853 },
  CP_PRODUCT_FLOW_WRAPPER_01: { file: 'cp-flow-wrappers.jpg', w: 1280, h: 576 },
  CP_PRODUCT_STRETCH_WRAPPER_01: { file: 'cp-stretch-wrappers.jpg', w: 1280, h: 960 },
  CP_PRODUCT_PALLETIZER_01: { file: 'cp-palletizers.jpg', w: 1280, h: 960 },
  CP_PRODUCT_COMPLETE_LINE_01: { file: 'cp-complete-packaging-lines.jpg', w: 1280, h: 960 },
  CP_PRODUCT_CONVEYOR_01: { file: 'cp-conveyor-systems.jpg', w: 1280, h: 960 },
  CP_PRODUCT_TELESCOPIC_CONVEYOR_01: { file: 'cp-telescopic-conveyors.jpg', w: 1280, h: 966 },
  CP_PRODUCT_TRUCK_LOADER_01: { file: 'cp-truck-loading.jpg', w: 1280, h: 853 },
  CP_PRODUCT_CHECKWEIGHER_01: { file: 'cp-checkweighers.jpg', w: 1280, h: 853 },
  CP_PRODUCT_INKJET_01: { file: 'cp-inkjet-printers.jpg', w: 1280, h: 853 },
  CP_PRODUCT_AUTOCODER_01: { file: 'cp-autocoders-handcoders.jpg', w: 1280, h: 387 },
  CP_PRODUCT_TTO_01: { file: 'cp-thermal-transfer-overprinters.jpg', w: 1280, h: 1280 },
  CP_PRODUCT_LIQUID_FILLING_01: { file: 'cp-liquid-filling-line.jpg', w: 1600, h: 900 },
  CP_PRODUCT_PHARMA_01: { file: 'cp-pharmaceutical-machines.jpg', w: 1280, h: 960 },

  CP_INDUSTRY_FMCG_LINE_01: { file: 'cp-industry-fmcg.jpg', w: 1280, h: 960 },
  CP_INDUSTRY_FOOD_LINE_01: { file: 'cp-industry-food.jpg', w: 1280, h: 960 },
  CP_INDUSTRY_PHARMA_LINE_01: { file: 'cp-industry-pharma.jpg', w: 1248, h: 832 },
  CP_INDUSTRY_OIL_LINE_01: { file: 'cp-liquid-filling-line.jpg', w: 1600, h: 900 },
  CP_INDUSTRY_PAINTS_LINE_01: { file: 'cp-industry-paints.jpg', w: 1344, h: 756 },
  CP_INDUSTRY_ENGINEERING_LINE_01: { file: 'cp-industry-engineering.jpg', w: 1344, h: 756 },
  CP_INDUSTRY_BREWERIES_LINE_01: { file: 'cp-industry-breweries.jpg', w: 1344, h: 756 },

  CP_ABOUT_ASSEMBLY_01: { file: 'cp-about-assembly-floor.jpg', w: 1280, h: 960 },
  CP_ABOUT_ENGINEERING_01: { file: 'cp-about-engineering-design.jpg', w: 1280, h: 854 },
  CP_ABOUT_TRIAL_01: { file: 'cp-about-trial-run.jpg', w: 1280, h: 720 },

  CP_SERVICE_AMC_01: { file: 'cp-service-amc.jpg', w: 1280, h: 851 },
  CP_SERVICE_SPARES_01: { file: 'cp-service-spares.jpg', w: 1280, h: 720 },
  CP_SERVICE_INSTALL_01: { file: 'cp-service-install.jpg', w: 1280, h: 960 },
  CP_SERVICE_TRAINING_01: { file: 'cp-service-training.jpg', w: 1280, h: 853 },

  CP_VIDEO_THUMB_LIQUID_01: { file: 'cp-liquid-filling-line.jpg', w: 1600, h: 900 },
  CP_VIDEO_THUMB_PALLETIZER_01: { file: 'cp-palletizers.jpg', w: 1280, h: 960 },
  CP_VIDEO_THUMB_CASEPACKER_01: { file: 'cp-case-packers.jpg', w: 1280, h: 853 },
  CP_VIDEO_THUMB_TRUCKLOADER_01: { file: 'cp-telescopic-conveyors.jpg', w: 1280, h: 966 },
};

export function getMediaAsset(anchor) {
  return MEDIA_ASSETS[anchor] || { file: 'cp-liquid-filling-line.jpg', w: 1600, h: 900 };
}
