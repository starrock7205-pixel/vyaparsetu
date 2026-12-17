(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.VyaparSetuEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var CONCEPTS = {
    chilli: ["chilli", "chili", "mirchi", "mirapa", "మిర్చి", "మిరప", "మిరపకాయ", "लाल मिर्च", "मिर्च", "लालमिर्च"],
    cold_storage: ["cold storage", "cold chain", "cold room", "శీతల గిడ్డంగి", "कोल्ड स्टोरेज", "शीत भंडारण"],
    cotton: ["cotton", "kapas", "కాటన్", "పత్తి", "దూది", "कपास", "रुई"],
    mill: ["mill", "mills", "miller", "spinning", "ginning", "మిల్లు", "మిల్లులు", "జిన్నింగ్", "मिल", "मिलें", "कताई"],
    textile: ["textile", "textiles", "fabric", "fabrics", "cloth", "टेक्सटाइल", "టెక్స్టైల్", "వస్త్రం", "వస్త్రాలు", "कपड़ा", "कपड़े", "वस्त्र"],
    wholesale: ["wholesale", "bulk", "హోల్‌సేల్", "టోకు", "थोक", "थोक बिक्री", "होलसेल"],
    spice: ["spice", "spices", "masala", "మసాలా", "సుగంధ ద్రవ్యాలు", "मसाला", "मसाले"],
    turmeric: ["turmeric", "haldi", "pasupu", "పసుపు", "हल्दी"],
    storage: ["storage", "warehouse", "warehousing", "గిడ్డంగి", "गोदाम", "भंडारण"],
    guntur: ["guntur", "గుంటూరు", "गुंटूर"],
    surat: ["surat", "સુરત", "सूरत", "సూరత్"],
    telangana: ["telangana", "తెలంగాణ", "तेलंगाना"],
    organic: ["organic", "జైవిక", "సేంద్రీయ", "जैविक"],
    export: ["export", "exporter", "exports", "ఎగుమతి", "निर्यात"],
    rice: ["rice", "paddy", "బియ్యం", "వరి", "चावल", "धान"],
    packaging: ["packaging", "carton", "ಪ్యాకింగ్", "ప్యాకేజింగ్", "पैकेजिंग", "डिब्बा"]
  };
  var ALIAS_TO_CONCEPT = Object.create(null);
  Object.keys(CONCEPTS).forEach(function (concept) {
    CONCEPTS[concept].concat([concept.replace(/_/g, " ")]).forEach(function (alias) {
      ALIAS_TO_CONCEPT[normalize(alias)] = concept;
    });
  });

  var STATES = [
    { code: "01", name: "Jammu & Kashmir" }, { code: "02", name: "Himachal Pradesh" },
    { code: "03", name: "Punjab" }, { code: "04", name: "Chandigarh" },
    { code: "05", name: "Uttarakhand" }, { code: "06", name: "Haryana" },
    { code: "07", name: "Delhi" }, { code: "08", name: "Rajasthan" },
    { code: "09", name: "Uttar Pradesh" }, { code: "10", name: "Bihar" },
    { code: "11", name: "Sikkim" }, { code: "12", name: "Arunachal Pradesh" },
    { code: "13", name: "Nagaland" }, { code: "14", name: "Manipur" },
    { code: "15", name: "Mizoram" }, { code: "16", name: "Tripura" },
    { code: "17", name: "Meghalaya" }, { code: "18", name: "Assam" },
    { code: "19", name: "West Bengal" }, { code: "20", name: "Jharkhand" },
    { code: "21", name: "Odisha" }, { code: "22", name: "Chhattisgarh" },
    { code: "23", name: "Madhya Pradesh" }, { code: "24", name: "Gujarat" },
    { code: "25", name: "Daman & Diu" }, { code: "26", name: "Dadra & Nagar Haveli" },
    { code: "27", name: "Maharashtra" }, { code: "28", name: "Andhra Pradesh" },
    { code: "29", name: "Karnataka" }, { code: "30", name: "Goa" },
    { code: "31", name: "Lakshadweep" }, { code: "32", name: "Kerala" },
    { code: "33", name: "Tamil Nadu" }, { code: "34", name: "Puducherry" },
    { code: "35", name: "Andaman & Nicobar Islands" }, { code: "36", name: "Telangana" },
    { code: "37", name: "Andhra Pradesh" }, { code: "38", name: "Ladakh" }
  ];

  var CATALOG = [
    {
      id: "VS-AP-001", name: "Guntur Fresh Chilli Collective", city: "Guntur", state: "Andhra Pradesh", stateCode: "37",
      category: "Spices & produce", description: "Dried and fresh Guntur chilli lots with nearby cold-chain handling and quality grading.",
      products: ["Red chilli", "Guntur Sannam", "Mirchi", "మిర్చి", "లంక మిరప"], concepts: ["chilli", "spice", "guntur", "cold_storage"],
      tags: ["Cold storage", "APEDA-ready lots", "Farm collective"], moq: 50, capacity: 18000, price: 185, gstRate: 5, hsn: "0904",
      gstin: "37AABCU9603R1ZM", rating: 4.8, reviews: 36, leadDays: 3, verified: true, aliases: ["Guntur", "గుంటూరు", "गुंटूर"]
    },
    {
      id: "VS-TS-014", name: "Karimnagar Cotton Ginning Works", city: "Karimnagar", state: "Telangana", stateCode: "36",
      category: "Textiles & cotton", description: "Small-batch cotton ginning and clean lint supply from Telangana grower networks.",
      products: ["Raw cotton", "Cotton lint", "పత్తి", "కాటన్"], concepts: ["cotton", "mill", "telangana"],
      tags: ["Ginning mill", "Farm-sourced", "Bale dispatch"], moq: 100, capacity: 9000, price: 92, gstRate: 5, hsn: "5201",
      gstin: "36AABCU9603R1ZP", rating: 4.7, reviews: 24, leadDays: 5, verified: true, aliases: ["Telangana", "తెలంగాణ", "तेलंगाना"]
    },
    {
      id: "VS-GJ-022", name: "Surat Loom & Textile Traders", city: "Surat", state: "Gujarat", stateCode: "24",
      category: "Textiles & cotton", description: "Wholesale fabric, greige cloth, and job-lot textiles from Surat MSME looms.",
      products: ["Polyester fabric", "Cotton fabric", "Textile rolls", "વસ્ત્ર", "कपड़ा"], concepts: ["textile", "wholesale", "cotton", "surat"],
      tags: ["Wholesale lots", "Loom-direct", "Sample available"], moq: 25, capacity: 12000, price: 145, gstRate: 5, hsn: "5407",
      gstin: "24AABCU9603R1ZJ", rating: 4.9, reviews: 51, leadDays: 4, verified: true, aliases: ["સુરત", "सूरत", "సూరత్"]
    },
    {
      id: "VS-TS-008", name: "Warangal Pasupu & Spice Co-op", city: "Warangal", state: "Telangana", stateCode: "36",
      category: "Spices & produce", description: "Traceable turmeric fingers and ground spice in flexible wholesale pack sizes.",
      products: ["Turmeric", "Pasupu", "పసుపు", "हल्दी"], concepts: ["turmeric", "spice", "wholesale"],
      tags: ["Co-operative", "Dried & powdered", "Bulk packs"], moq: 40, capacity: 7000, price: 128, gstRate: 5, hsn: "0910",
      gstin: "36AABCU9603R1ZQ", rating: 4.6, reviews: 18, leadDays: 4, verified: true, aliases: ["తెలంగాణ"]
    },
    {
      id: "VS-AP-019", name: "Vijayawada Harvest Rice Suppliers", city: "Vijayawada", state: "Andhra Pradesh", stateCode: "37",
      category: "Grains & staples", description: "Milled rice and paddy sourced from regional farmer-producer organisations.",
      products: ["Rice", "Paddy", "బియ్యం", "వరి", "चावल"], concepts: ["rice", "wholesale"],
      tags: ["Milled to order", "FPO network", "Bulk sacks"], moq: 200, capacity: 25000, price: 54, gstRate: 5, hsn: "1006",
      gstin: "37AABCU9603R1ZN", rating: 4.5, reviews: 29, leadDays: 2, verified: true, aliases: ["విజయవాడ"]
    },
    {
      id: "VS-GJ-031", name: "Aarav Eco-Pack MSME", city: "Surat", state: "Gujarat", stateCode: "24",
      category: "Packaging", description: "Recycled corrugated cartons and custom small-run packaging for regional manufacturers.",
      products: ["Carton boxes", "Packaging", "ప్యాకేజింగ్", "पैकेजिंग"], concepts: ["packaging", "wholesale", "surat"],
      tags: ["Recycled board", "Custom sizes", "Low-waste"], moq: 100, capacity: 15000, price: 18, gstRate: 18, hsn: "4819",
      gstin: "24AABCU9603R1ZK", rating: 4.4, reviews: 16, leadDays: 6, verified: true, aliases: ["સુરત", "सूरत"]
    },
    {
      id: "VS-AP-027", name: "Coastal Cold Chain Services", city: "Guntur", state: "Andhra Pradesh", stateCode: "37",
      category: "Logistics & storage", description: "Shared cold rooms and short-haul refrigerated dispatch for produce traders.",
      products: ["Cold storage", "Cold chain", "గిడ్డంగి", "कोल्ड स्टोरेज"], concepts: ["cold_storage", "storage", "guntur"],
      tags: ["Shared capacity", "Temperature logged", "Local dispatch"], moq: 1, capacity: 1500, price: 42, gstRate: 18, hsn: "9967",
      gstin: "37AABCU9603R1ZL", rating: 4.7, reviews: 22, leadDays: 1, verified: true, aliases: ["గుంటూరు", "गुंटूर"]
    },
    {
      id: "VS-TS-033", name: "Nizamabad Cotton Spinners", city: "Nizamabad", state: "Telangana", stateCode: "36",
      category: "Textiles & cotton", description: "Cotton yarn and spinning services with small and medium mill-run options.",
      products: ["Cotton yarn", "Spinning mill", "పత్తి మిల్లులు", "कपास मिल"], concepts: ["cotton", "mill", "textile", "telangana"],
      tags: ["Spinning mill", "Multiple yarn counts", "MSME unit"], moq: 75, capacity: 11000, price: 210, gstRate: 5, hsn: "5205",
      gstin: "36AABCU9603R1ZR", rating: 4.6, reviews: 31, leadDays: 6, verified: true, aliases: ["నిజామాబాద్", "తెలంగాణ"]
    }
  ];

  function normalize(value) {
    return String(value == null ? "" : value).normalize("NFKC").toLocaleLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim();
  }

  function conceptSet(value, extras) {
    var text = " " + normalize(value) + " ";
    var found = new Set(extras || []);
    Object.keys(ALIAS_TO_CONCEPT).forEach(function (alias) {
      if (alias && text.indexOf(" " + alias + " ") !== -1) found.add(ALIAS_TO_CONCEPT[alias]);
    });
    return found;
  }

  function wordSet(value) {
    return new Set(normalize(value).split(" ").filter(function (word) { return word.length > 1; }));
  }

  function grams(value) {
    var out = new Set();
    normalize(value).split(" ").forEach(function (word) {
      var padded = "^" + word + "$";
      if (Array.from(padded).length < 4) {
        out.add(padded);
        return;
      }
      var chars = Array.from(padded);
      for (var i = 0; i <= chars.length - 3; i += 1) out.add(chars.slice(i, i + 3).join(""));
    });
    return out;
  }

  function cosine(a, b) {
    if (!a.size || !b.size) return 0;
    var intersection = 0;
    a.forEach(function (key) { if (b.has(key)) intersection += 1; });
    return intersection / Math.sqrt(a.size * b.size);
  }

  function catalogText(supplier) {
    return [
      supplier.name, supplier.city, supplier.state, supplier.category, supplier.description,
      supplier.products.join(" "), supplier.tags.join(" "), supplier.aliases.join(" ")
    ].join(" ");
  }

  function getSupplierConcepts(supplier) {
    return conceptSet(catalogText(supplier), supplier.concepts);
  }

  function scoreSupplier(query, supplier) {
    var queryConcepts = conceptSet(query);
    var docConcepts = getSupplierConcepts(supplier);
    var queryWords = wordSet(query);
    var docWords = wordSet(catalogText(supplier));
    var matchedWords = [];
    queryWords.forEach(function (word) {
      var concept = ALIAS_TO_CONCEPT[word];
      if (docWords.has(word) || (concept && docConcepts.has(concept))) matchedWords.push(word);
    });
    var sparse = queryWords.size ? matchedWords.length / queryWords.size : 0;
    var denseConcept = cosine(queryConcepts, docConcepts);
    var denseNgram = cosine(grams(query), grams(catalogText(supplier)));
    var dense = queryConcepts.size ? denseConcept * 0.84 + denseNgram * 0.16 : denseNgram;
    var score = query.trim() ? dense * 0.64 + sparse * 0.36 : 0;
    var cityText = normalize([supplier.city].concat(supplier.aliases).join(" "));
    if (query.trim() && normalize(query).split(" ").some(function (word) { return word.length > 2 && cityText.split(" ").indexOf(word) !== -1; })) {
      score += 0.09;
    }
    score = Math.max(0, Math.min(1, score));
    return {
      supplier: supplier,
      score: score,
      matchedTerms: matchedWords,
      matchedConcepts: Array.from(queryConcepts).filter(function (concept) { return docConcepts.has(concept); })
    };
  }

  function searchSuppliers(query, filters) {
    filters = filters || {};
    var text = String(query || "").trim();
    return CATALOG.filter(function (supplier) {
      if (filters.category && supplier.category !== filters.category) return false;
      if (filters.city && normalize(supplier.city) !== normalize(filters.city)) return false;
      if (filters.maxMoq && supplier.moq > Number(filters.maxMoq)) return false;
      return true;
    }).map(function (supplier) {
      var result = scoreSupplier(text, supplier);
      if (!text) result.score = supplier.rating / 5;
      return result;
    }).sort(function (a, b) {
      return b.score - a.score || b.supplier.rating - a.supplier.rating || a.supplier.name.localeCompare(b.supplier.name);
    });
  }

  function calculateInvoice(supplier, quantity, buyer) {
    var qty = Number(quantity);
    if (!supplier || !Number.isInteger(qty) || qty < 1) throw new RangeError("Choose a supplier and a whole-number quantity greater than zero.");
    var subtotal = supplier.price * qty;
    var tax = subtotal * supplier.gstRate / 100;
    var buyerState = String((buyer && buyer.stateCode) || "");
    var interstate = buyerState && buyerState !== supplier.stateCode;
    var invoice = {
      supplierId: supplier.id,
      supplierName: supplier.name,
      sellerGstin: supplier.gstin,
      buyerName: String((buyer && buyer.name) || "Buyer").trim() || "Buyer",
      buyerGstin: String((buyer && buyer.gstin) || "").trim().toUpperCase(),
      buyerStateCode: buyerState,
      placeOfSupply: (STATES.find(function (state) { return state.code === buyerState; }) || {}).name || supplier.state,
      product: supplier.products[0],
      hsn: supplier.hsn,
      quantity: qty,
      unitPrice: supplier.price,
      subtotal: subtotal,
      gstRate: supplier.gstRate,
      cgst: interstate ? 0 : tax / 2,
      sgst: interstate ? 0 : tax / 2,
      igst: interstate ? tax : 0,
      total: Math.round((subtotal + tax) * 100) / 100,
      taxType: interstate ? "IGST" : "CGST + SGST"
    };
    return invoice;
  }

  return {
    CATALOG: CATALOG,
    STATES: STATES,
    searchSuppliers: searchSuppliers,
    calculateInvoice: calculateInvoice,
    normalize: normalize
  };
});
