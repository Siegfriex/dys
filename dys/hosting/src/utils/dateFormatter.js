// Utility for date formatting
export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString();
};

