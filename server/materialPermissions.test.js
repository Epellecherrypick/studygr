import test from "node:test";
import assert from "node:assert/strict";
import { canManageMaterials } from "../shared/materialPermissions.js";

const group = {
  owner: { _id: "owner" },
  subjects: [
    { name: "Chemistry", lead: { _id: "chemistry-lead" } },
    { name: "Biology", lead: "biology-lead" },
    { name: "History", lead: null }
  ]
};

test("owner can manage materials in every subject", () => {
  for (const subject of group.subjects) assert.equal(canManageMaterials(group, subject.name, "owner"), true);
});

test("a lead can only manage their assigned subject", () => {
  assert.equal(canManageMaterials(group, "Chemistry", "chemistry-lead"), true);
  assert.equal(canManageMaterials(group, "Biology", "chemistry-lead"), false);
  assert.equal(canManageMaterials(group, "History", "chemistry-lead"), false);
  assert.equal(canManageMaterials(group, "Biology", { _id: "biology-lead" }), true);
});

test("unassigned users and unknown subjects cannot manage materials", () => {
  assert.equal(canManageMaterials(group, "Chemistry", "member"), false);
  assert.equal(canManageMaterials(group, "History", "member"), false);
  assert.equal(canManageMaterials(group, "Unknown", "chemistry-lead"), false);
  assert.equal(canManageMaterials(group, "History", null), false);
});
