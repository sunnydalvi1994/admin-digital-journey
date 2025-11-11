// utils/stringUtils.js
export const removeSpaceInString = (label = '') => {
  return label?.trim().split(' ').join('') || '';
};

// Indian number formatter output from "1000000" to "10,00,000"
export const formatIndianNumber = (num = '') => {
  const x = num?.replace(/\D/g, '');
  return x.length > 3
    ? x.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + x.slice(-3)
    : x;
};

// 🧭 Focus helper
export const focusField = (fieldName) => {
  const input = document.querySelector(`[name="${fieldName}"]`);
  if (input) input.focus();
};

export const validateFormFields = (fieldsToCheck, watch, setError) => {
  let hasError = false;

  for (const { name, label, isRequired = true } of fieldsToCheck) {
    const value = watch(name);

    // 🧩 Required field check
    if (isRequired && (!value || value.toString().trim() === '')) {
      setError(name, {
        type: 'manual',
        message: `${label} is required`
      });

      // Focus the first invalid field
      if (!hasError) focusField(name);

      hasError = true;
    }
  }

  return !hasError; // ✅ returns true if all valid
};
