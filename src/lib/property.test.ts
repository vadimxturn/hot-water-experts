import test from "node:test";
import assert from "node:assert/strict";
import { latestPermit, streetKey } from "./property";

const record = (Work_Desc: string, Status_Date = "12/15/2021", Current_Status = "Finaled") => ({ Work_Desc, Status_Date, Current_Status });

test("matches street suffixes and uses only the most recent finaled permit", () => {
  assert.equal(streetKey(" 915 i Street "), "915 I ST");
  assert.deepEqual(latestPermit([record("40 gallon gas water heater"), record("50 gallon electric water heater in garage", "01/03/2023"), record("gas water heater", "02/01/2024", "Expired")]),
    { permitDate: "2023-01-03", heater: "electric_tank", location: "garage", gallons: 50 });
});
test("avoids guessing for mixed equipment, ADUs and repairs", () => {
  for (const text of ["gas to heat pump water heater", "gas water heater for ADU", "repair electric water heater", "water heater"]) {
    assert.equal(latestPermit([record(text)]).heater, undefined);
  }
  assert.deepEqual(latestPermit([record("gas water heater", "01/01/2026", "Issued")]), {});
});
