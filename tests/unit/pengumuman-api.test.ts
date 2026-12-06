import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { middleware } from "../../src/middleware";
import { validateAdminWriteRequest } from "../../src/lib/request-security";

describe("Integrasi Keamanan API Admin Pengumuman (401, 415, 403)", () => {
  it("mengembalikan 401 saat mengakses /api/admin/pengumuman tanpa cookie sesi", async () => {
    const reqGet = new NextRequest("http://localhost:3000/api/admin/pengumuman", {
      method: "GET",
    });
    const resGet = await middleware(reqGet);
    assert.equal(resGet.status, 401);

    const reqPost = new NextRequest("http://localhost:3000/api/admin/pengumuman", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ judul: "Uji" }),
    });
    const resPost = await middleware(reqPost);
    assert.equal(resPost.status, 401);

    const reqPatch = new NextRequest("http://localhost:3000/api/admin/pengumuman/1", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "terbit" }),
    });
    const resPatch = await middleware(reqPatch);
    assert.equal(resPatch.status, 401);
  });

  it("mengembalikan 415 saat Content-Type bukan application/json", () => {
    const req = new NextRequest("http://localhost:3000/api/admin/pengumuman", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        "content-type": "text/plain",
        origin: "http://localhost:3000",
      },
      body: "judul=uji",
    });
    const check = validateAdminWriteRequest(req);
    assert.equal(check.ok, false);
    if (!check.ok) {
      assert.equal(check.status, 415);
    }
  });

  it("mengembalikan 403 saat Origin berbeda dengan Host", () => {
    const req = new NextRequest("http://localhost:3000/api/admin/pengumuman", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        "content-type": "application/json",
        origin: "https://situs-lain.example",
      },
      body: JSON.stringify({ judul: "Uji CSRF" }),
    });
    const check = validateAdminWriteRequest(req);
    assert.equal(check.ok, false);
    if (!check.ok) {
      assert.equal(check.status, 403);
    }
  });

  it("menerima permintaan tulis dengan Content-Type application/json dan Origin sama", () => {
    const req = new NextRequest("http://localhost:3000/api/admin/pengumuman", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        "content-type": "application/json",
        origin: "http://localhost:3000",
      },
      body: JSON.stringify({ judul: "Uji Valid" }),
    });
    const check = validateAdminWriteRequest(req);
    assert.equal(check.ok, true);
  });
});
