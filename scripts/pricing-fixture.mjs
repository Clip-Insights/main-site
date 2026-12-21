import http from "node:http";

// Synthetic responses in the shape of the backend's PlanSerializer (/api/plans/)
// and BillingCatalogView (/api/billing/catalog/).
function plan(slug, name, monthlyPrice) {
  return {
    slug, name, description: `Synthetic ${name} plan`, monthly_price_usd: monthlyPrice,
    daily_summaries: 20, daily_chat_messages: 30, max_chat_query_chars: 2000,
    transcript_token_budget: 4000, storage_limit_mb: 2048, max_file_size_mb: 50,
    max_note_chars: 5000, max_notes_per_video: 20, max_screenshots_per_video: 20,
    cloud_sync: false,
  };
}
const plans = [plan("guest", "Guest", 0), plan("free", "Free", 0), plan("pro", "Pro", 10)];
const catalog = [{
  plan_slug: "pro", monthly_price_usd: 10, annual_price_usd: 100,
  paddle_price_id_monthly: "fixture-month", paddle_price_id_annual: "fixture-year",
}];

/**
 * Serves both catalogs on a random loopback port. The first path segment selects the case:
 * `/<mode>-<nonce>/api/...`, so every case has its own URL and so its own fetch-cache key.
 */
export async function startPricingFixture() {
  const server = http.createServer((request, response) => {
    const match = request.url?.match(/^\/(success|plans-fail|billing-fail)-[\w-]+\/api\/(plans|billing\/catalog)\/$/);
    let status = 404, body = {};
    if (match) {
      const [, mode, endpoint] = match;
      const failing = mode === (endpoint === "plans" ? "plans-fail" : "billing-fail");
      status = failing ? 503 : 200;
      if (!failing) body = endpoint === "plans" ? { plans } : { catalog };
    }
    response.writeHead(status, { "content-type": "application/json" });
    response.end(JSON.stringify(body));
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  return { server, origin: `http://127.0.0.1:${server.address().port}` };
}
