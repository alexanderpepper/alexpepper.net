<script>
  import Icon from '../../lib/Icon.svelte'
  import { page } from '$app/state'
  import { afterNavigate } from '$app/navigation'
  import { toggle } from '../../lib/theme.js'

  let { children, data } = $props()
  let drawer = $state()
  let hidden = $state(false)
  let previous = 0

  afterNavigate(() => {
    drawer?.close()
    previous = window.scrollY
    hidden = false
  })

  function dismiss(event) {
    if (drawer?.open && event.clientX >= drawer.getBoundingClientRect().right) drawer.close()
  }

  function scroll() {
    const y = Math.max(0, window.scrollY)
    if (y !== previous) hidden = y > 48 && y > previous
    previous = y
  }
</script>

<svelte:window onscroll={scroll} onpointerup={dismiss} />

<div class="catalog">
  <div class={{ toolbar: true, hidden }}>
    <button aria-label="Open navigation" onclick={() => drawer.showModal()}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"/></svg>
    </button>
    <h1>{page.data.app?.name ?? 'Alex Pepper'}</h1>
    <button aria-label="Toggle dark mode" onclick={toggle}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M17.66 7.93 12 2.27 6.34 7.93a8 8 0 1 0 11.32 0zM12 19.59V5.1l4.24 4.25A6 6 0 0 1 12 19.59z"/>
      </svg>
    </button>
  </div>

  <dialog bind:this={drawer} aria-label="Navigation" closedby="any">
    <a class="home" href="/a" onclick={() => drawer.close()}>Alex Pepper</a>
    {#each data.apps as app (app.id)}
      <a href="/a/{app.id}" onclick={() => drawer.close()}>
        <Icon id={app.id} size={20} />
        {app.name}
      </a>
    {/each}
  </dialog>
  <div role="main">{@render children()}</div>
</div>

<style>
  :global(body:has(.catalog)) { width: 100% }
  :global(body:has(.catalog dialog[open])) { overflow: hidden }
  .catalog {
    --bar: #f5f5f5;
    --surface: white;
    padding-top: 48px;
  }
  :global(.dark) .catalog { --bar: #212121; --surface: #212121 }
  .toolbar {
    position: fixed; inset: 0 0 auto; height: 48px; z-index: 2;
    background: var(--bar); display: flex; align-items: center; padding: 0 4px;
    box-shadow: 0 2px 4px -1px #0003, 0 4px 5px #0002, 0 1px 10px #0002;
    transition: transform .2s ease;
  }
  .hidden:not(:has(:focus-visible)) { transform: translateY(-110%) }
  h1 { font: 400 20px/1.5 Roboto,sans-serif; letter-spacing: normal; margin: 0 auto 0 4px }
  button { border: none; width: 48px; height: 48px; border-radius: 50% }
  button:hover, dialog a:hover { background: #8882; color: inherit }
  svg { fill: currentColor; width: 24px; height: 24px }
  dialog {
    background: var(--surface); color: inherit; border: none; margin: 0;
    width: min(256px,85vw); max-height: 100%; height: 100%; padding: 8px 0;
    box-shadow: 0 8px 20px #0004;
  }
  dialog::backdrop { background: #0007 }
  dialog a {
    display: flex; align-items: center; gap: 16px; padding: 12px 20px;
    font-size: 1.25rem; line-height: 1.3;
  }
  dialog a:focus-visible { outline: none }
  dialog .home { font-size: 1.75rem; font-weight: 400; padding-block: 8px }
  dialog a :global(img) { flex: none; width: 1em; box-shadow: none }
  @media(prefers-reduced-motion:reduce) { .toolbar { transition: none } }
</style>
