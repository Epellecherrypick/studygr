import test from "node:test";
import assert from "node:assert/strict";
import { describeMongoError } from "./mongoDiagnostics.js";

test("reports authentication and permission problems without leaking credentials", () => {
  assert.match(describeMongoError({ code: 18, message: "secret" }), /Authentication failed/);
  assert.match(describeMongoError({ code: 13 }), /permissions|permission/);
  assert.doesNotMatch(describeMongoError({ message: "secret" }), /secret/);
  assert.match(describeMongoError({ message: "querySrv ECONNREFUSED" }), /DNS/);
});
