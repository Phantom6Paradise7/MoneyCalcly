// Rent vs buy: compares the net worth of a buyer and a renter year by year.
// The renter invests what the buyer spends upfront (down payment + closing costs), and each
// month whoever has the lower housing cost invests the difference. Rates are % per year.
import { amortizationSchedule, calculateMonthlyPayment, roundCents } from "./loan";

export interface RentVsBuyInput {
  monthlyRent: number;
  rentIncrease: number;
  homePrice: number;
  downPaymentPercent: number;
  mortgageRate: number;
  termYears: number;
  yearsStaying: number;
  homeAppreciation: number;
  /** Property tax, % of the home's value per year. */
  propertyTaxRate: number;
  /** Maintenance and homeowners insurance, % of the home's value per year. */
  maintenanceRate: number;
  /** Buyer's closing costs, % of the price, paid upfront. */
  closingCostRate: number;
  /** Selling costs (agent fees etc.), % of the sale price, paid when you sell. */
  sellingCostRate: number;
  /** Return earned on money invested instead of spent on housing. */
  investmentReturn: number;
}

export interface RentVsBuyYear {
  year: number;
  /** Home value after selling costs − mortgage balance + buyer's investments. */
  buyNetWorth: number;
  /** Renter's investments. */
  rentNetWorth: number;
  homeValue: number;
  mortgageBalance: number;
}

export interface RentVsBuyResult {
  monthlyMortgage: number;
  downPayment: number;
  closingCosts: number;
  /** Year-one monthly cost of owning: mortgage + property tax + maintenance. */
  firstMonthOwnerCost: number;
  totalRentPaid: number;
  totalOwnerCosts: number;
  years: RentVsBuyYear[];
  /** Buy net worth − rent net worth when you leave; positive means buying comes out ahead. */
  advantage: number;
  cheaper: "buy" | "rent" | "same";
  /** First year in which buying is ahead (null if renting stays ahead the whole stay). */
  breakEvenYear: number | null;
}

const pct = (n: number) => n / 100;

export function rentVsBuy(input: RentVsBuyInput): RentVsBuyResult | null {
  const values = Object.values(input) as number[];
  if (!values.every(Number.isFinite)) return null;
  const {
    monthlyRent,
    rentIncrease,
    homePrice,
    downPaymentPercent,
    mortgageRate,
    termYears,
    yearsStaying,
    homeAppreciation,
    propertyTaxRate,
    maintenanceRate,
    closingCostRate,
    sellingCostRate,
    investmentReturn,
  } = input;
  if (
    monthlyRent < 0 ||
    homePrice <= 0 ||
    downPaymentPercent < 0 ||
    downPaymentPercent > 100 ||
    mortgageRate < 0 ||
    !Number.isInteger(termYears) ||
    termYears < 1 ||
    !Number.isInteger(yearsStaying) ||
    yearsStaying < 1 ||
    [propertyTaxRate, maintenanceRate, closingCostRate, sellingCostRate].some((n) => n < 0) ||
    homeAppreciation <= -100 ||
    investmentReturn <= -100 ||
    rentIncrease <= -100
  ) {
    return null;
  }

  const downPayment = roundCents(homePrice * pct(downPaymentPercent));
  const closingCosts = roundCents(homePrice * pct(closingCostRate));
  const loan = roundCents(homePrice - downPayment);
  const termMonths = termYears * 12;
  const schedule = loan > 0 ? amortizationSchedule(loan, mortgageRate, termMonths) : [];
  const monthlyMortgage = loan > 0 ? calculateMonthlyPayment(loan, mortgageRate, termMonths) : 0;
  const monthlyGrowth = Math.pow(1 + pct(investmentReturn), 1 / 12) - 1;

  let rentPortfolio = downPayment + closingCosts;
  let buyPortfolio = 0;
  let totalRentPaid = 0;
  let totalOwnerCosts = 0;
  let firstMonthOwnerCost = 0;
  const years: RentVsBuyYear[] = [];

  for (let month = 1; month <= yearsStaying * 12; month++) {
    const yearIndex = Math.floor((month - 1) / 12);
    const valueAtYearStart = homePrice * Math.pow(1 + pct(homeAppreciation), yearIndex);
    const mortgage = month <= schedule.length ? schedule[month - 1].payment : 0;
    const ownerCost =
      mortgage + (valueAtYearStart * (pct(propertyTaxRate) + pct(maintenanceRate))) / 12;
    const rent = monthlyRent * Math.pow(1 + pct(rentIncrease), yearIndex);
    if (month === 1) firstMonthOwnerCost = ownerCost;

    rentPortfolio *= 1 + monthlyGrowth;
    buyPortfolio *= 1 + monthlyGrowth;
    if (ownerCost > rent) rentPortfolio += ownerCost - rent;
    else buyPortfolio += rent - ownerCost;
    totalRentPaid += rent;
    totalOwnerCosts += ownerCost;

    if (month % 12 === 0) {
      const year = month / 12;
      const homeValue = homePrice * Math.pow(1 + pct(homeAppreciation), year);
      const mortgageBalance = month <= schedule.length ? schedule[month - 1].balance : 0;
      years.push({
        year,
        homeValue: roundCents(homeValue),
        mortgageBalance,
        buyNetWorth: roundCents(
          homeValue * (1 - pct(sellingCostRate)) - mortgageBalance + buyPortfolio,
        ),
        rentNetWorth: roundCents(rentPortfolio),
      });
    }
  }

  const last = years[years.length - 1];
  const advantage = roundCents(last.buyNetWorth - last.rentNetWorth);
  const breakEven = years.find((y) => y.buyNetWorth >= y.rentNetWorth);
  return {
    monthlyMortgage,
    downPayment,
    closingCosts,
    firstMonthOwnerCost: roundCents(firstMonthOwnerCost),
    totalRentPaid: roundCents(totalRentPaid),
    totalOwnerCosts: roundCents(totalOwnerCosts),
    years,
    advantage,
    cheaper: Math.abs(advantage) < 0.5 ? "same" : advantage > 0 ? "buy" : "rent",
    breakEvenYear: breakEven ? breakEven.year : null,
  };
}
