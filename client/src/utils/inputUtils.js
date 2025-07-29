export const isValidAmountInput = (value) => {
  const regex = /^\d{0,6}(\.\d{0,2})?$/;
  return value === "" || regex.test(value);
};
