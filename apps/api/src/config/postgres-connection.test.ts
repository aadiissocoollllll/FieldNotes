import assert from "node:assert/strict";
import test from "node:test";
import { withExplicitPostgresSslMode } from "./postgres-connection";

test("makes legacy PostgreSQL SSL aliases explicitly use verify-full", () => {
  for (const sslMode of ["prefer", "require", "verify-ca"]) {
    const connection = new URL(withExplicitPostgresSslMode(
      `postgresql://fieldnotes:secret@db.example.test/fieldnotes?sslmode=${sslMode}&application_name=fieldnotes`
    ));

    assert.equal(connection.searchParams.get("sslmode"), "verify-full");
    assert.equal(connection.searchParams.get("application_name"), "fieldnotes");
  }
});

test("preserves explicit PostgreSQL modes and URLs without an SSL alias", () => {
  for (const url of [
    "postgresql://fieldnotes:secret@db.example.test/fieldnotes?sslmode=verify-full",
    "postgres://fieldnotes:secret@localhost/fieldnotes",
    "postgresql://fieldnotes:secret@db.example.test/fieldnotes?sslmode=disable"
  ]) {
    assert.equal(withExplicitPostgresSslMode(url), url);
  }
});
