<script lang="ts">
  import ThomasLogo from "$lib/components/ThomasLogo.svelte";
  import {
    buildHouseSnapshot,
    buildNotices,
    buildSuggestedActions,
  } from "$lib/business-intelligence";
  import {
    listInventoryScans,
    listShiftLogs,
    listAuditTrails,
    getInventorySummary,
    chatWithAssistant,
  } from "$lib/api";
  import {
    addChatMessage,
    appState,
    buildChatContext,
    loadSampleHouse,
    setMobileScreen,
    setActiveTab,
  } from "$lib/stores/app.svelte";
  import type { MobileScreen, NoticeAction, WorkflowTab } from "$lib/types";

  let dismissed = $state<Set<string>>(new Set());
  let ready = $state(false);

  const snapshot = $derived(
    buildHouseSnapshot(appState.inventoryScans, appState.shiftLogs),
  );
  const notices = $derived(
    buildNotices(appState.inventoryScans, appState.shiftLogs),
  );
  const visibleNotices = $derived(
    notices.filter((n) => !dismissed.has(n.id)),
  );
  const suggested = $derived(buildSuggestedActions(snapshot));
  const emptyHouse = $derived(
    ready &&
      appState.inventoryScans.length === 0 &&
      appState.shiftLogs.length === 0,
  );

  async function refresh() {
    appState.inventoryScans = await listInventoryScans(100);
    appState.shiftLogs = await listShiftLogs(50);
    appState.auditTrails = await listAuditTrails(100);
    appState.summary = await getInventorySummary();
    ready = true;
  }

  async function runAction(action: NoticeAction, noticeTitle: string) {
    if (action.target === "chat") {
      const userMsg = `Tell me more about this: ${noticeTitle}`;
      addChatMessage("user", userMsg);
      setMobileScreen("chat");
      try {
        const reply = await chatWithAssistant(
          userMsg,
          buildChatContext(),
          appState.chatMessages,
        );
        addChatMessage("assistant", reply);
      } catch {
        addChatMessage(
          "assistant",
          "Forgive me — one moment. Ask again from Chat and I’ll pick up the thread.",
        );
      }
      return;
    }
    setMobileScreen(action.target as MobileScreen);
    if (
      action.target === "home" ||
      action.target === "inventory" ||
      action.target === "shift" ||
      action.target === "audit" ||
      action.target === "order"
    ) {
      setActiveTab(action.target as WorkflowTab);
    }
  }

  function goSuggested(target: "inventory" | "shift" | "chat" | "order") {
    setMobileScreen(target);
    if (target !== "chat") setActiveTab(target);
  }

  $effect(() => {
    refresh();
  });
</script>

<section class="panel">
  <header class="panel-header">
    <div>
      <h2>Shift Overview</h2>
      <p class="lead">
        Counts, close status, and action items from today’s floor activity.
      </p>
    </div>
  </header>

  <div class="scroll-body">
    {#if !emptyHouse}
    <section class="snapshot" aria-label="House snapshot">
      <article
        class="snap-card"
        class:tone-ok={snapshot.inventoryAttention === 0 &&
          snapshot.inventoryMinor === 0}
        class:tone-watch={snapshot.inventoryAttention === 0 &&
          snapshot.inventoryMinor > 0}
        class:tone-alert={snapshot.inventoryAttention > 0}
      >
        <span class="snap-label">Inventory counts</span>
        <strong
          >{snapshot.inventoryExact} matched expected</strong
        >
        <span class="snap-meta">
          {snapshot.inventoryMinor} need review · {snapshot.inventoryAttention} need recount
        </span>
      </article>
      <article
        class="snap-card"
        class:tone-ok={snapshot.tonightClose === "Closed"}
        class:tone-watch={snapshot.tonightClose !== "Closed"}
      >
        <span class="snap-label">Tonight’s close</span>
        <strong>{snapshot.tonightClose}</strong>
        <span class="snap-meta">REG-01 ready when you are</span>
      </article>
      <article
        class="snap-card"
        class:tone-ok={snapshot.recentDiscrepancies === 0}
        class:tone-alert={snapshot.recentDiscrepancies > 0}
      >
        <span class="snap-label">Open discrepancies</span>
        <strong
          >{snapshot.recentDiscrepancies} open</strong
        >
        <span class="snap-meta"
          >{snapshot.runningLow} products running low</span
        >
      </article>
    </section>
    {/if}

    <section class="notices" aria-labelledby="notices-heading">
      <div class="section-head">
        <ThomasLogo variant="mark" width={28} height={28} />
        <h3 id="notices-heading">Thomas noticed</h3>
      </div>

      {#if !ready}
        <p class="empty">Reading the house…</p>
      {:else if emptyHouse}
        <p class="empty quiet">
          The house is quiet — nothing has been counted or closed on this device.
        </p>
        <div class="empty-actions">
          <button
            type="button"
            class="action primary"
            onclick={() => {
              setActiveTab("inventory");
              setMobileScreen("inventory");
            }}
          >
            Start a cellar count
          </button>
          <button type="button" class="action" onclick={() => loadSampleHouse()}>
            Load a sample night
          </button>
        </div>
      {:else if visibleNotices.length === 0}
        <p class="empty">The house looks quiet. I’ll speak up when something needs you.</p>
      {:else}
        {#each visibleNotices as notice (notice.id)}
          <article class="notice {notice.severity}">
            <div class="notice-top">
              <span class="severity-label">{notice.severity}</span>
            </div>
            <h4>{notice.title}</h4>
            <p>{notice.detail}</p>
            <div class="notice-actions">
              {#each notice.actions as action}
                <button
                  type="button"
                  class="action"
                  class:primary={action.target === "chat" ||
                    action.label.includes("Review") ||
                    action.label.includes("Prepare")}
                  onclick={() => runAction(action, notice.title)}
                >
                  {action.label}
                </button>
              {/each}
            </div>
          </article>
        {/each}
      {/if}
    </section>

    {#if !emptyHouse}
    <section class="suggested" aria-label="Suggested actions">
      <h3>Suggested actions</h3>
      <div class="suggested-row">
        {#each suggested as item}
          <button type="button" class="suggested-btn" onclick={() => goSuggested(item.target)}>
            {item.label}
            <span aria-hidden="true">→</span>
          </button>
        {/each}
      </div>
    </section>
    {/if}
  </div>
</section>

<style>
  .panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    gap: 0.75rem;
  }

  .panel-header {
    flex-shrink: 0;
    padding-top: 0.15rem;
  }

  h2 {
    margin: 0;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 1.45rem;
    font-weight: 700;
    color: var(--midnight);
  }

  .lead {
    margin: 0.35rem 0 0;
    font-size: 0.9rem;
    color: var(--text-muted);
    line-height: 1.4;
  }

  .scroll-body {
    flex: 1;
    overflow-y: auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
    padding-bottom: var(--scroll-end-pad);
    -webkit-overflow-scrolling: touch;
  }

  .snapshot {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.5rem;
  }

  .snap-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 0.7rem 0.65rem;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .snap-card.tone-ok {
    background: var(--green-bg);
    border-color: rgba(45, 138, 94, 0.28);
  }

  .snap-card.tone-ok strong {
    color: var(--green);
  }

  .snap-card.tone-watch {
    background: var(--watch-bg);
    border-color: rgba(163, 107, 40, 0.28);
  }

  .snap-card.tone-watch strong {
    color: var(--watch);
  }

  .snap-card.tone-alert {
    background: var(--red-bg);
    border-color: rgba(196, 74, 74, 0.28);
  }

  .snap-card.tone-alert strong {
    color: var(--red);
  }

  .snap-label {
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  .snap-card strong {
    font-size: 0.92rem;
    color: var(--midnight);
    line-height: 1.25;
  }

  .snap-meta {
    font-size: 0.72rem;
    color: var(--text-muted);
    line-height: 1.3;
  }

  .section-head {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    margin-bottom: 0.55rem;
  }

  h3 {
    margin: 0;
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--midnight);
  }

  .notice {
    background: var(--surface);
    border: 1px solid var(--border);
    border-left-width: 4px;
    border-radius: 10px;
    padding: 0.85rem 0.9rem;
    margin-bottom: 0.55rem;
  }

  .notice.urgent {
    border-left-color: var(--red);
    background: var(--red-bg);
  }

  .notice.watch {
    border-left-color: var(--watch);
    background: var(--watch-bg);
  }

  .notice.info {
    border-left-color: var(--cloud-blue);
    background: var(--cloud-bg);
  }

  .severity-label {
    font-size: 0.62rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  .notice.urgent .severity-label {
    color: var(--red);
  }

  .notice.watch .severity-label {
    color: var(--watch);
  }

  .notice.info .severity-label {
    color: var(--cloud-blue);
  }

  .notice h4 {
    margin: 0.3rem 0 0.35rem;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 1rem;
    font-weight: 700;
    color: var(--midnight);
    line-height: 1.3;
  }

  .notice p {
    margin: 0 0 0.7rem;
    font-size: 0.88rem;
    color: var(--text-muted);
    line-height: 1.4;
  }

  .notice-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .action {
    min-height: 34px;
    padding: 0.35rem 0.7rem;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--surface-2);
    color: var(--midnight);
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
  }

  .action.primary {
    background: var(--cognac);
    border-color: var(--cognac);
    color: #fff;
  }

  .empty {
    margin: 0;
    font-style: italic;
    color: var(--text-muted);
    font-size: 0.9rem;
  }

  .empty.quiet {
    padding: 0.75rem 0.85rem;
    border-radius: 10px;
    background: var(--green-bg);
    border: 1px solid rgba(45, 138, 94, 0.22);
    color: var(--green);
    font-style: normal;
  }

  .empty-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 0.65rem;
  }

  .suggested h3 {
    margin-bottom: 0.5rem;
  }

  .suggested-row {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .suggested-btn {
    display: flex;
    justify-content: space-between;
    align-items: center;
    text-align: left;
    padding: 0.7rem 0.85rem;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--midnight);
    font-size: 0.88rem;
    font-weight: 600;
    cursor: pointer;
  }

  .suggested-btn span {
    color: var(--cognac);
  }

  @media (max-width: 480px) {
    .snapshot {
      grid-template-columns: 1fr;
    }

    h2 {
      font-size: 1.3rem;
    }
  }
</style>
