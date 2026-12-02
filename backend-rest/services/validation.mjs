import { callService } from "./service-client.mjs";

async function validateActivity(kind, input) {
  const data = {
    startTime: input.startTime,
    notes: input.notes || "",
  };

  const rules = {
    startTime: { required: true, type: "string" },
    notes: { type: "string" },
  };

  if (kind === "bottle") {
    data.breastMilkAmountMl = Number(input.breastMilkAmountMl || 0);
    data.formulaAmountMl = Number(input.formulaAmountMl || 0);
    data.unspecifiedAmountMl = Number(input.unspecifiedAmountMl || 0);

    rules.breastMilkAmountMl = {
      required: true, type: "number", min: 0,
    };
    rules.formulaAmountMl = {
      required: true, type: "number", min: 0,
    };
    rules.unspecifiedAmountMl = {
      required: true, type: "number", min: 0,
    };
  } else if (kind === "sleep") {
    data.endTime = input.endTime;
    rules.endTime = { required: true, type: "string" };
  } else if (kind === "diaper") {
    data.diaperType = input.diaperType;
    rules.diaperType = { required: true, type: "string" };
  } else if (kind === "weight") {
    data.weightKg = Number(input.weightKg);
    rules.weightKg = {
      required: true, type: "number", min: 0.01,
    };
  } else {
    throw new Error("Unknown activity.");
  }

  const response = await callService("validation", { data, rules });

    if (!response.valid) {
    throw new Error(response.errors.join(" "));
    }

    data.startTime = new Date(data.startTime).toISOString();

    if (kind === "sleep") {
    data.endTime = new Date(data.endTime).toISOString();
    }

    return data;
}

export { validateActivity };