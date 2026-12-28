/**
 * Product technical questionnaire configurations.
 * To add another product questionnaire later, add a new key matching its catalogue.json slug.
 */
export const QUESTIONNAIRES = {
  checkweighers: {
    slug: 'checkweighers',
    title: 'Questionnaire for Online Check Weigher',
    subtitle: 'Check Weighing System',
    bareMinimumNote: 'Highlighted orange fields are the bare minimum data required to select a model.',
    contact: {
      company: 'Concept Packaging International Pvt. Ltd.',
      address: '306, 3rd Floor, Champaklal Industrial Estate, Sion Koliwada Road, Near Sion Telephone Exchange, Sion (East), Mumbai 400022',
      person: 'Mr. Das Vellu',
      phone: '+91 93243 24554',
      emails: ['shriram@conceptpackagingindia.com', 'das.vellu@conceptpackagingindia.com'],
    },
    industries: ['Pharma', 'Food & Beverage', 'FMCG', 'Breweries', 'Sugar', 'Others'],
    conveyorTypes: [
      { key: 'weighingOnly', label: 'Check weighing with weighing conveyor only' },
      { key: 'infeedOutfeed', label: 'Check weighing with weighing conveyor including infeed & outfeed conveyor' },
      { key: 'rejectionConveyor', label: 'Check weighing with rejection conveyor' },
    ],
    conveyorPreferenceHint: 'Gravity / belt / modular / slat chain / motorised roller conveyor etc',
    mainFunctions: [
      'Standard check weighing',
      'Standard check weighing with rejection mechanism',
      'Standard check weighing with rejection mechanism & data acquisition',
    ],
    productTypesHint: 'Carton box / polybag / pouch / packet / can / bottle',
    rejectionMechanisms: ['Pusher', 'Dropdown', 'Diverter', 'Airjet', 'Other'],
  },
};

export function getQuestionnaire(slug) {
  return QUESTIONNAIRES[slug] || null;
}
