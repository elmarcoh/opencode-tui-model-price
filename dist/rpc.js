// @bun
// src/rpc.ts
function stdSchema(validator) {
  return {
    "~standard": {
      version: 1,
      vendor: "model-pricing",
      validate: (value) => {
        const issue = validator ? validator(value) : null;
        return issue ? { issues: [{ message: issue }] } : { value };
      }
    }
  };
}
var hiddenStateSchema = stdSchema((value) => {
  if (!value || typeof value !== "object")
    return "Expected an object with hidden models";
  const hidden = value.hidden;
  if (!Array.isArray(hidden))
    return "Expected hidden to be an array";
  for (const ref of hidden) {
    if (!ref || typeof ref !== "object")
      return "Invalid hidden model reference";
    if (typeof ref.providerID !== "string" || typeof ref.modelID !== "string") {
      return "Invalid hidden model reference";
    }
  }
  return null;
});
var catalogStateSchema = stdSchema((value) => {
  if (!value || typeof value !== "object")
    return "Expected an object with catalog models";
  const models = value.models;
  if (!Array.isArray(models))
    return "Expected models to be an array";
  for (const ref of models) {
    if (!ref || typeof ref !== "object")
      return "Invalid catalog model reference";
    if (typeof ref.providerID !== "string" || typeof ref.modelID !== "string") {
      return "Invalid catalog model reference";
    }
  }
  return null;
});
var hideRefSchema = {
  type: "object",
  properties: {
    providerID: { type: "string" },
    modelID: { type: "string" },
    name: { type: "string" }
  },
  required: ["providerID", "modelID", "name"],
  additionalProperties: false
};
var hideStateJsonSchema = {
  type: "object",
  properties: {
    models: { type: "array", items: hideRefSchema },
    hidden: { type: "array", items: hideRefSchema }
  },
  required: ["models", "hidden"],
  additionalProperties: false
};
var HideModelBridge = {
  id: "hide-model",
  events: {
    changed: { schema: hideStateJsonSchema }
  },
  methods: {
    list: {
      input: { type: "object", properties: {}, additionalProperties: false },
      output: hideStateJsonSchema
    },
    set: {
      input: {
        type: "object",
        properties: { hidden: { type: "array", items: hideRefSchema } },
        required: ["hidden"],
        additionalProperties: false
      },
      output: hideStateJsonSchema
    }
  }
};
var ModelPricingRpc = {
  id: "model-pricing",
  events: {
    updated: {
      schema: stdSchema()
    },
    hiddenChanged: {
      schema: hiddenStateSchema
    }
  },
  methods: {
    getPrices: {
      input: stdSchema(),
      output: stdSchema()
    },
    forceRefresh: {
      input: stdSchema(),
      output: stdSchema()
    },
    listHidden: {
      input: stdSchema(),
      output: hiddenStateSchema
    },
    listCatalog: {
      input: stdSchema(),
      output: catalogStateSchema
    },
    setHidden: {
      input: hiddenStateSchema,
      output: hiddenStateSchema
    }
  }
};
function parseHiddenRefs(value) {
  const source = Array.isArray(value) ? value : value && typeof value === "object" && Array.isArray(value.hidden) ? value.hidden : [];
  const refs = [];
  for (const candidate of source) {
    if (!candidate || typeof candidate !== "object")
      continue;
    const ref = candidate;
    if (typeof ref.providerID !== "string" || typeof ref.modelID !== "string")
      continue;
    refs.push({
      providerID: ref.providerID,
      modelID: ref.modelID,
      name: typeof ref.name === "string" ? ref.name : ref.modelID
    });
  }
  return refs;
}
function parseCatalogModels(value) {
  const source = Array.isArray(value) ? value : value && typeof value === "object" && Array.isArray(value.models) ? value.models : [];
  const refs = [];
  for (const candidate of source) {
    if (!candidate || typeof candidate !== "object")
      continue;
    const ref = candidate;
    if (typeof ref.providerID !== "string" || typeof ref.modelID !== "string")
      continue;
    refs.push({
      providerID: ref.providerID,
      modelID: ref.modelID,
      name: typeof ref.name === "string" ? ref.name : ref.modelID,
      enabled: ref.enabled !== false,
      hidden: ref.hidden === true,
      type: typeof ref.type === "string" ? ref.type : undefined
    });
  }
  return refs;
}
export {
  HideModelBridge,
  ModelPricingRpc,
  parseCatalogModels,
  parseHiddenRefs
};
