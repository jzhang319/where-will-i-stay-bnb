// Smoke test for the Express API, run by .github/workflows/smoke-test.yml.
//
// It expects a migrated and seeded database, then starts the real backend app
// (the same module Vercel serves from api/index.js) on a free port and drives
// it over HTTP. It fails if any core route errors, so a dependency bump that
// breaks Express, Sequelize, csurf, bcryptjs or jsonwebtoken fails the check
// that Dependabot auto-merge waits on.
//
// Run locally from backend/ with the env vars in the workflow (SQLite file):
//   npx sequelize db:migrate && npx sequelize db:seed:all
//   && node ../.github/scripts/smoke-test.js
const path = require("path");

const backend = path.resolve(__dirname, "../../backend");
const app = require(path.join(backend, "app"));
const db = require(path.join(backend, "db/models"));

const failures = [];
const check = (label, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${label} ${detail}`.trimEnd());
  if (!ok) failures.push(label);
};

// Minimal cookie jar, enough for the csrf and token cookies.
const jar = {};
const remember = (res) => {
  for (const c of res.headers.getSetCookie()) {
    const [pair] = c.split(";");
    const i = pair.indexOf("=");
    jar[pair.slice(0, i)] = pair.slice(i + 1);
  }
};
const cookieHeader = () =>
  Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; ");

async function main() {
  await db.sequelize.authenticate();
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, url, body) => {
    const headers = { cookie: cookieHeader() };
    if (body) headers["content-type"] = "application/json";
    if (method !== "GET") headers["XSRF-Token"] = jar["XSRF-TOKEN"];
    const res = await fetch(base + url, {
      method,
      headers,
      body: body && JSON.stringify(body),
    });
    remember(res);
    const json = await res.json().catch(() => null);
    return { status: res.status, json };
  };

  try {
    let r = await call("GET", "/api/csrf/restore");
    check("GET /api/csrf/restore", r.status === 200 && !!jar["XSRF-TOKEN"], r.status);

    r = await call("GET", "/api/spots");
    check("GET /api/spots", r.status === 200 && r.json?.Spots?.length > 0, r.status);

    r = await call("GET", "/api/spots/1");
    check("GET /api/spots/1", r.status === 200 && !!r.json?.id, r.status);

    r = await call("GET", "/api/spots/1/reviews");
    check("GET /api/spots/1/reviews", r.status === 200, r.status);

    r = await call("POST", "/api/session", {
      credential: "demo@user.io",
      password: "password",
    });
    check("POST /api/session (demo user)", r.status === 200, r.status);

    r = await call("GET", "/api/session");
    check("GET /api/session (logged in)", r.status === 200 && r.json?.email === "demo@user.io", r.status);

    for (const url of ["/api/spots/current", "/api/bookings/current", "/api/reviews/current"]) {
      r = await call("GET", url);
      check(`GET ${url}`, r.status === 200, r.status);
    }

    r = await call("DELETE", "/api/session");
    check("DELETE /api/session", r.status === 200, r.status);
  } finally {
    server.close();
    await db.sequelize.close();
  }

  if (failures.length) {
    console.log(`\n${failures.length} smoke check(s) failed: ${failures.join(", ")}`);
    process.exit(1);
  }
  console.log("\nAll smoke checks passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
