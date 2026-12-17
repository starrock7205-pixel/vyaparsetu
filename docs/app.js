(function () {
  "use strict";

  var Engine = window.VyaparSetuEngine;
  var STORAGE_KEY = "vyaparsetu-trade-desk-v1";
  var state = {
    query: "",
    category: "",
    city: "",
    maxMoq: "",
    buyerName: "",
    buyerGstin: "",
    buyerStateCode: "27",
    voiceLanguage: "en-IN",
    quantity: 100,
    selectedSupplierId: "",
    savedSupplierIds: [],
    invoices: []
  };
  var noticeTimer;

  function byId(id) { return document.getElementById(id); }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function loadState() {
    try {
      var parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (!parsed || typeof parsed !== "object") return;
      state = Object.assign(state, parsed);
      if (!Array.isArray(state.savedSupplierIds)) state.savedSupplierIds = [];
      if (!Array.isArray(state.invoices)) state.invoices = [];
    } catch (error) {
      showNotice("Browser storage is unavailable. You can still search and preview offers during this visit.");
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      showNotice("Could not save to this browser. Search and invoice preview are still available.");
    }
  }

  function showNotice(message) {
    var node = byId("notice");
    node.textContent = message;
    node.hidden = false;
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(function () { node.hidden = true; }, 3200);
  }

  function getFilters() {
    return {
      category: byId("category-filter").value,
      city: byId("city-filter").value,
      maxMoq: byId("max-moq").value
    };
  }

  function getCurrentSupplier() {
    return Engine.CATALOG.find(function (supplier) { return supplier.id === state.selectedSupplierId; }) || null;
  }

  function formatMoney(value) {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(value);
  }

  function populateOptions() {
    var categories = Array.from(new Set(Engine.CATALOG.map(function (item) { return item.category; }))).sort();
    var cities = Array.from(new Set(Engine.CATALOG.map(function (item) { return item.city; }))).sort();
    byId("category-filter").innerHTML += categories.map(function (value) {
      return '<option value="' + escapeHtml(value) + '">' + escapeHtml(value) + '</option>';
    }).join("");
    byId("city-filter").innerHTML += cities.map(function (value) {
      return '<option value="' + escapeHtml(value) + '">' + escapeHtml(value) + '</option>';
    }).join("");
    byId("buyer-state").innerHTML = Engine.STATES.map(function (stateItem) {
      return '<option value="' + stateItem.code + '">' + escapeHtml(stateItem.name) + '</option>';
    }).join("");
  }

  function renderSuppliers() {
    var results = Engine.searchSuppliers(state.query, getFilters());
    byId("result-count").textContent = results.length + " " + (results.length === 1 ? "offer" : "offers") + (state.query ? " · best semantic and keyword matches" : " · verified local sample suppliers");
    if (!results.length) {
      byId("supplier-list").innerHTML = '<div class="empty-state"><strong>No suppliers fit those filters.</strong>Try a wider location, category, or order size.</div>';
      return;
    }
    byId("supplier-list").innerHTML = results.map(function (result) {
      var supplier = result.supplier;
      var saved = state.savedSupplierIds.indexOf(supplier.id) !== -1;
      var matched = result.matchedConcepts.slice(0, 3).map(function (concept) {
        return '<span class="tag">Meaning: ' + escapeHtml(concept.replace(/_/g, " ")) + '</span>';
      }).join("");
      return '<article class="supplier-card">' +
        '<div class="supplier-top"><div><h3 class="supplier-name">' + escapeHtml(supplier.name) + '</h3>' +
        '<p class="supplier-location">⌖ ' + escapeHtml(supplier.city + ", " + supplier.state) + ' · ' + escapeHtml(supplier.category) + '</p></div>' +
        '<div class="score-box"><div class="score">' + Math.round(result.score * 100) + '%</div><div class="score-caption">match fit</div></div></div>' +
        '<p class="supplier-desc">' + escapeHtml(supplier.description) + '</p>' +
        '<div class="tags"><span class="verified">✓ Sample verified MSME</span>' + supplier.tags.map(function (tag) { return '<span class="tag">' + escapeHtml(tag) + '</span>'; }).join("") + matched + '</div>' +
        '<div class="supplier-meta"><span>★ ' + supplier.rating.toFixed(1) + ' (' + supplier.reviews + ')</span><span>MOQ ' + supplier.moq + '</span><span>' + supplier.leadDays + ' day dispatch</span><span>GST ' + supplier.gstRate + '%</span></div>' +
        '<div class="supplier-actions"><div class="price">' + formatMoney(supplier.price) + ' <small>/ unit · ' + supplier.capacity.toLocaleString("en-IN") + ' available</small></div>' +
        '<div class="card-buttons"><button class="btn btn-quiet btn-small" type="button" data-save="' + supplier.id + '">' + (saved ? "✓ Saved" : "＋ Shortlist") + '</button>' +
        '<button class="btn btn-primary btn-small" type="button" data-preview="' + supplier.id + '">Preview invoice</button></div></div></article>';
    }).join("");
  }

  function renderInvoice() {
    var supplier = getCurrentSupplier();
    var saveButton = byId("save-invoice");
    if (!supplier) {
      byId("invoice-preview").className = "invoice-empty";
      byId("invoice-preview").textContent = "Select “Preview invoice” on a supplier offer to get started.";
      saveButton.disabled = true;
      return;
    }
    var invoice;
    try {
      invoice = Engine.calculateInvoice(supplier, Number(byId("order-qty").value), {
        name: byId("buyer-name").value,
        gstin: byId("buyer-gstin").value,
        stateCode: byId("buyer-state").value
      });
    } catch (error) {
      byId("invoice-preview").className = "invoice-empty";
      byId("invoice-preview").textContent = error.message;
      saveButton.disabled = true;
      return;
    }
    state.quantity = invoice.quantity;
    saveButton.disabled = false;
    var invoiceId = "VS-DRAFT-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + String(state.invoices.length + 1).padStart(3, "0");
    byId("invoice-preview").className = "invoice";
    byId("invoice-preview").innerHTML =
      '<div class="invoice-head"><strong>VyaparSetu · Invoice preview</strong><span>' + invoiceId + ' · Draft only</span></div>' +
      '<div class="invoice-body">' +
      '<div class="invoice-line"><span>Supplier</span><strong>' + escapeHtml(invoice.supplierName) + '</strong></div>' +
      '<div class="invoice-line"><span>Seller GSTIN (sample)</span><span>' + escapeHtml(invoice.sellerGstin) + '</span></div>' +
      '<div class="invoice-line"><span>Buyer</span><span>' + escapeHtml(invoice.buyerName) + '</span></div>' +
      '<div class="invoice-line"><span>Place of supply</span><span>' + escapeHtml(invoice.placeOfSupply) + '</span></div>' +
      '<div class="invoice-line"><span>' + escapeHtml(invoice.product) + ' × ' + invoice.quantity + '</span><span>' + formatMoney(invoice.subtotal) + '</span></div>' +
      '<div class="invoice-line"><span>HSN ' + escapeHtml(invoice.hsn) + ' · GST ' + invoice.gstRate + '%</span><span>' + formatMoney(invoice.cgst + invoice.sgst + invoice.igst) + '</span></div>' +
      (invoice.igst ? '<div class="invoice-line"><span>IGST</span><span>' + formatMoney(invoice.igst) + '</span></div>' :
        '<div class="invoice-line"><span>CGST + SGST</span><span>' + formatMoney(invoice.cgst) + ' + ' + formatMoney(invoice.sgst) + '</span></div>') +
      '<div class="invoice-line invoice-total"><span>Estimated total</span><span>' + formatMoney(invoice.total) + '</span></div>' +
      '<p class="invoice-disclaimer">Illustrative draft using sample supplier data; verify HSN, GST rate, and registration details before any transaction.</p></div>';
    saveButton.dataset.invoice = JSON.stringify(invoice);
  }

  function renderSaved() {
    var supplierRows = state.savedSupplierIds.map(function (id) {
      var supplier = Engine.CATALOG.find(function (item) { return item.id === id; });
      if (!supplier) return "";
      return '<div class="saved-row"><span><strong>' + escapeHtml(supplier.name) + '</strong><small>Shortlisted · ' + escapeHtml(supplier.city) + '</small></span><button type="button" data-open-saved="' + supplier.id + '">Open</button></div>';
    }).join("");
    var invoiceRows = state.invoices.slice(-3).reverse().map(function (invoice) {
      return '<div class="saved-row"><span><strong>' + escapeHtml(invoice.draftId) + '</strong><small>' + escapeHtml(invoice.supplierName) + ' · ' + formatMoney(invoice.total) + '</small></span><span class="tag">Draft</span></div>';
    }).join("");
    byId("saved-list").innerHTML = (supplierRows + invoiceRows) || '<p class="privacy-note" style="margin:0">No saved offers or drafts yet.</p>';
  }

  function persistInputs() {
    state.query = byId("query").value;
    state.category = byId("category-filter").value;
    state.city = byId("city-filter").value;
    state.maxMoq = byId("max-moq").value;
    state.buyerName = byId("buyer-name").value;
    state.buyerGstin = byId("buyer-gstin").value;
    state.buyerStateCode = byId("buyer-state").value;
    state.voiceLanguage = byId("voice-language").value;
    state.quantity = Number(byId("order-qty").value) || 1;
    saveState();
  }

  function runSearch() {
    state.query = byId("query").value.trim();
    persistInputs();
    renderSuppliers();
  }

  function showPreview(id) {
    state.selectedSupplierId = id;
    var supplier = getCurrentSupplier();
    byId("order-qty").value = Math.max(supplier.moq, Number(byId("order-qty").value) || supplier.moq);
    persistInputs();
    renderInvoice();
    byId("trade-desk").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function initVoiceSearch() {
    var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      byId("voice-button").addEventListener("click", function () {
        showNotice("Voice search is not supported in this browser. Try a text search preset instead.");
      });
      return;
    }
    byId("voice-button").addEventListener("click", function () {
      var recognition = new Recognition();
      recognition.lang = byId("voice-language").value;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onstart = function () { byId("voice-button").textContent = "Listening…"; };
      recognition.onresult = function (event) {
        byId("query").value = event.results[0][0].transcript;
        runSearch();
      };
      recognition.onerror = function (event) {
        showNotice(event.error === "not-allowed" ? "Microphone permission was denied. You can still type or use a preset." : "Voice input did not complete. Please try typing your search.");
      };
      recognition.onend = function () { byId("voice-button").textContent = "🎙 Voice"; };
      try { recognition.start(); } catch (error) { showNotice("Voice input could not start. Please type your search."); }
    });
  }

  function wireEvents() {
    byId("search-button").addEventListener("click", runSearch);
    byId("query").addEventListener("input", function () { state.query = byId("query").value; renderSuppliers(); persistInputs(); });
    byId("query").addEventListener("keydown", function (event) { if (event.key === "Enter") runSearch(); });
    document.querySelectorAll("[data-query]").forEach(function (button) {
      button.addEventListener("click", function () {
        byId("query").value = button.dataset.query;
        runSearch();
        byId("query").focus();
      });
    });
    ["category-filter", "city-filter", "max-moq"].forEach(function (id) {
      byId(id).addEventListener("change", function () { persistInputs(); renderSuppliers(); });
    });
    ["buyer-name", "buyer-gstin", "buyer-state", "order-qty", "voice-language"].forEach(function (id) {
      byId(id).addEventListener("input", function () { persistInputs(); renderInvoice(); });
      byId(id).addEventListener("change", function () { persistInputs(); renderInvoice(); });
    });
    byId("supplier-list").addEventListener("click", function (event) {
      var saveButton = event.target.closest("[data-save]");
      var previewButton = event.target.closest("[data-preview]");
      if (saveButton) {
        var id = saveButton.dataset.save;
        var index = state.savedSupplierIds.indexOf(id);
        if (index === -1) state.savedSupplierIds.push(id);
        else state.savedSupplierIds.splice(index, 1);
        saveState();
        renderSuppliers();
        renderSaved();
        return;
      }
      if (previewButton) showPreview(previewButton.dataset.preview);
    });
    byId("saved-list").addEventListener("click", function (event) {
      var button = event.target.closest("[data-open-saved]");
      if (button) showPreview(button.dataset.openSaved);
    });
    byId("save-invoice").addEventListener("click", function () {
      var invoice = JSON.parse(byId("save-invoice").dataset.invoice || "null");
      if (!invoice) return;
      invoice.draftId = "VS-DRAFT-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + String(state.invoices.length + 1).padStart(3, "0");
      invoice.createdAt = new Date().toISOString();
      state.invoices.push(invoice);
      persistInputs();
      renderSaved();
      renderInvoice();
      showNotice("Draft saved in this browser only. It has not been issued or sent.");
    });
    byId("clear-data").addEventListener("click", function () {
      try { localStorage.removeItem(STORAGE_KEY); } catch (error) { showNotice("Browser storage could not be cleared."); return; }
      state = { query: "", category: "", city: "", maxMoq: "", buyerName: "", buyerGstin: "", buyerStateCode: "27", voiceLanguage: "en-IN", quantity: 100, selectedSupplierId: "", savedSupplierIds: [], invoices: [] };
      fillForm();
      renderSuppliers();
      renderInvoice();
      renderSaved();
      showNotice("Local search preferences and trade desk drafts cleared.");
    });
    initVoiceSearch();
  }

  function fillForm() {
    byId("query").value = state.query || "";
    byId("category-filter").value = state.category || "";
    byId("city-filter").value = state.city || "";
    byId("max-moq").value = state.maxMoq || "";
    byId("buyer-name").value = state.buyerName || "";
    byId("buyer-gstin").value = state.buyerGstin || "";
    byId("buyer-state").value = state.buyerStateCode || "27";
    byId("voice-language").value = state.voiceLanguage || "en-IN";
    byId("order-qty").value = state.quantity || 100;
  }

  function start() {
    loadState();
    populateOptions();
    fillForm();
    wireEvents();
    renderSuppliers();
    renderInvoice();
    renderSaved();
  }

  if (Engine) start();
  else document.addEventListener("DOMContentLoaded", function () {
    byId("supplier-list").innerHTML = '<div class="empty-state"><strong>Matching engine did not load.</strong>Reload the page to try again.</div>';
  });
})();
