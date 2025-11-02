import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  balance: 0,
  loan: "",
  loanPurpose: "",
  isLoading: false,
};

const accountSlice = createSlice({
  name: "account",
  initialState,
  reducers: {
    deposit(state, action) {
      state.balance += action.payload;
      state.isLoading = false;
    },
    withdraw(state, action) {
      state.balance -= action.payload;
    },
    convertCurrency(state) {
      state.isLoading = true;
    },
    requestLoan: {
      prepare(amount, purpose) {
        return {
          payload: {
            amount,
            purpose,
          },
        };
      },
      reducer(state, action) {
        if (state.loan) return;
        state.loan = action.payload.amount;
        state.loanPurpose = action.payload.purpose;
        state.balance += action.payload.amount;
      },
    },
    payLoan(state) {
      state.balance -= state.loan;
      state.loan = 0;
      state.loanPurpose = "";
    },
  },
});

export const deposit = (amount, currency) => {
  if (currency === "USD") return { type: "account/deposit", payload: amount };

  return async function (dispatch) {
    dispatch({ type: "account/convertCurrency" });
    const response = await fetch(
      `https://api.frankfurter.dev/v1/latest?base=${currency}&symbols=${"USD"}`
    );
    const data = await response.json();
    const rate = data.rates.USD;
    dispatch({ type: "account/deposit", payload: amount * rate });
  };
};

export const { withdraw, requestLoan, payLoan } = accountSlice.actions;

export default accountSlice.reducer;
