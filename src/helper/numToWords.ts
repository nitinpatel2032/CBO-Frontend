export default function numberToWords(num: number) {
  if (num === 0) return "Zero Rupees Only";

  const belowTwenty = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];

  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  function helper(n: number): string {
    let str = "";
    if (n < 20) str = belowTwenty[n];
    else if (n < 100)
      str =
        tens[Math.floor(n / 10)] + (n % 10 ? " " + belowTwenty[n % 10] : "");
    else
      str =
        belowTwenty[Math.floor(n / 100)] +
        " Hundred" +
        (n % 100 ? " and " + helper(n % 100) : "");
    return str.trim();
  }

  const integerPart = Math.floor(num);
  const decimalPart = Math.round((num - integerPart) * 100);

  let result = "";

  if (integerPart > 0) {
    let n = integerPart;
    const parts = [];

    // 1. Hundreds (Last 3 digits)
    parts.push({ val: n % 1000, suffix: "" });
    n = Math.floor(n / 1000);

    // 2. Thousands (Next 2 digits)
    if (n > 0) {
      parts.push({ val: n % 100, suffix: "Thousand" });
      n = Math.floor(n / 100);
    }

    // 3. Lakhs (Next 2 digits)
    if (n > 0) {
      parts.push({ val: n % 100, suffix: "Lakh" });
      n = Math.floor(n / 100);
    }

    // 4. Crores (Remaining digits)
    if (n > 0) {
      parts.push({ val: n, suffix: "Crore" });
    }

    // Reuse helper to construct string
    for (let j = parts.length - 1; j >= 0; j--) {
      if (parts[j].val !== 0) {
        result +=
          helper(parts[j].val) +
          (parts[j].suffix ? " " + parts[j].suffix : "") +
          " ";
      }
    }
    result = result.trim() + " Rupees";
  } else {
    result = "Zero Rupees";
  }

  if (decimalPart > 0) {
    result += " and " + helper(decimalPart) + " Paise";
  }

  return result + " Only";
}
