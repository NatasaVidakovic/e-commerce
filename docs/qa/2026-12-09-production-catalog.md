# Production catalogue reconciliation

The published store still returned 93 legacy Nana products after the reviewed catalogue was pushed. Product 117 (necklace stand) and product 123 (brush bag) were both publicly available. Production startup skipped the development seed, and publishing containers did not apply the separately prepared SQL scripts.

API startup now applies the bundled catalogue revision once to an existing managed Nana store, independently of demo seeding and schema migrations. It identifies products using their names, aliases and managed image paths. It archives rejected products, adds eleven missing small products, and updates approved descriptions and galleries. Existing retained IDs, prices, stock and administrator uploads survive. All five active photo holders remain available. Other stores and unmanaged uploads are excluded.

Changes and the catalogue revision marker commit in one transaction. The marker is derived from the bundled catalogue and stored as `NanaCatalogAppliedRevision`. Subsequent restarts skip the revision, preserving later administrator edits. Deliberate manual archives remain archived even when a newer revision is applied. Product response cache entries are invalidated after the transaction; basket data is unaffected. Existing BAM currency settings receive the reviewed separator before KM.

Validation uses a fixture of the 93 public legacy records captured before publication. The regression test verifies convergence to 39 active products and 65 archived legacy products, with eleven additions and every original ID preserved. It also verifies retained prices/stock, five photo holders, both pictured removals, gallery primaries, currency spacing and repeatability. Additional tests cover other/unmanaged stores, later administrator edits, manual archives and administrator uploads. All 174 backend tests pass.

A local SQL Server startup smoke test ran the API in Production with demo seeding and startup migrations disabled. The transaction completed and the 66-character revision marker was stored. The startup path is also checked after the five additional owner-selected withdrawals; all five photo holders remain active.

No database schema migration or SSH credential is required. The existing main-branch build publishes both image digests to the Hostinger production manifest. Actual public catalogue verification must follow deployment; Git push or a successful image build alone does not prove the database has been reconciled.

The final additional selection withdraws products 89, 93, 98, 106 and 159. The cat-planter photograph in the story page is replaced with an active small accessory. Product and site-settings response caches are both cleared after the revision so updated currency formatting is visible immediately.
