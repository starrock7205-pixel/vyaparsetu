"use strict";

var test = require("node:test");
var assert = require("node:assert/strict");
var Engine = require("../docs/engine.js");

function firstMatch(query) {
  return Engine.searchSuppliers(query)[0].supplier;
}

test("multilingual presets find the intended local supplier", function () {
  assert.equal(firstMatch("Mirchi cold storage Guntur").id, "VS-AP-001");
  assert.equal(firstMatch("తెలుగు పత్తి మిల్లులు").id, "VS-TS-033");
  assert.equal(firstMatch("सूरत टेक्सटाइल होलसेल").id, "VS-GJ-022");
});

test("hybrid ranking is deterministic and filters are applied", function () {
  var a = Engine.searchSuppliers("Mirchi cold storage Guntur").map(function (item) { return [item.supplier.id, item.score]; });
  var b = Engine.searchSuppliers("Mirchi cold storage Guntur").map(function (item) { return [item.supplier.id, item.score]; });
  assert.deepEqual(a, b);
  assert.ok(a[0][1] > 0.5);
  assert.ok(Engine.searchSuppliers("", { category: "Textiles & cotton" }).every(function (item) {
    return item.supplier.category === "Textiles & cotton";
  }));
  assert.ok(Engine.searchSuppliers("", { maxMoq: 50 }).every(function (item) { return item.supplier.moq <= 50; }));
});

test("invoice preview applies intra-state split GST and interstate IGST", function () {
  var supplier = Engine.CATALOG.find(function (item) { return item.id === "VS-AP-001"; });
  var sameState = Engine.calculateInvoice(supplier, 10, { name: "Buyer", stateCode: "37" });
  assert.equal(sameState.subtotal, 1850);
  assert.equal(sameState.cgst, 46.25);
  assert.equal(sameState.sgst, 46.25);
  assert.equal(sameState.igst, 0);
  assert.equal(sameState.total, 1942.5);

  var interstate = Engine.calculateInvoice(supplier, 10, { name: "Buyer", stateCode: "27" });
  assert.equal(interstate.cgst, 0);
  assert.equal(interstate.sgst, 0);
  assert.equal(interstate.igst, 92.5);
});

test("invoice preview rejects invalid quantities", function () {
  var supplier = Engine.CATALOG[0];
  assert.throws(function () { Engine.calculateInvoice(supplier, 0, { stateCode: "37" }); }, RangeError);
  assert.throws(function () { Engine.calculateInvoice(supplier, 1.5, { stateCode: "37" }); }, RangeError);
});
