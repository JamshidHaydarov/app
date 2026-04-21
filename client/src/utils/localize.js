export function getLocalizedField(item, fieldName, lang) {
  if (!item) return '';
  if (lang === 'uz' && item[`${fieldName}_uz`]) {
    return item[`${fieldName}_uz`];
  }
  if (lang === 'en' && item[`${fieldName}_en`]) {
    return item[`${fieldName}_en`];
  }
  return item[fieldName] || '';
}

export function formatWeight(weight, lang) {
  if (!weight) return '';
  if (lang === 'ru') return weight;
  
  let formatted = weight;
  if (lang === 'uz') {
    formatted = formatted.replace('г', ' g').replace('мл', ' ml').replace('л', ' l').replace('шт', ' dona');
  } else if (lang === 'en') {
    formatted = formatted.replace('г', 'g').replace('мл', 'ml').replace('л', 'l').replace('шт', ' pcs');
  }
  return formatted;
}
