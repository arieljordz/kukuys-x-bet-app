export const isValidAmountInput = (value) => {
  const regex = /^(?!0\d)\d{1,6}(\.\d{0,2})?$/;
  return value === "" || regex.test(value);
};
