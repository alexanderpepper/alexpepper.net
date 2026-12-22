<script>
  import Arrow from "../../../lib/Arrow.svelte"
  import Icon from '../../../lib/Icon.svelte'
  let { data } = $props()
  let app = $derived(data.app)
  let info = $derived(app.iTunesData)
  let shots = $derived([...(info.screenshotUrls ?? []), ...(info.ipadScreenshotUrls ?? [])])
  let index = $state(0)
  let dialog
  let failed = $state(null)

  function move(step) {
    index = (index + step + shots.length) % shots.length
  }
  function navigate(event) {
    if (!dialog?.open) return
    if (event.key === 'ArrowRight') move(1)
    if (event.key === 'ArrowLeft') move(-1)
  }
</script>
<svelte:head><title>{app.name} · Alex Pepper</title></svelte:head>
<svelte:window onkeydown={navigate} />

<div class="detail">
  <div class="phone">
    {#key app.id}
      {#if failed === app.id}
        {#if shots.length}<img src={shots[0]} alt="{app.name} preview" />{:else}Preview unavailable{/if}
      {:else}
        <video src={app.videoUrl} aria-label="{app.name} demo" poster={shots[0]}
          autoplay muted playsinline loop onerror={() => failed = app.id}></video>
      {/if}
    {/key}
  </div>
  <section>
    <Icon id={app.id} size={256} />
    {#if info.trackName}<h2>{info.trackName}</h2>{/if}
    {#if shots.length}
      <button class="open" onclick={() => { index = 0; dialog.showModal() }}>View screenshots</button>
    {/if}
    <p>{info.description}</p>
    <div class="badges">
      {#if info.trackViewUrl}
        <a href={info.trackViewUrl} target="_blank" rel="noopener"><img src="/app-store-badge.svg" alt="Download on the App Store" /></a>
      {:else}
        <img class="unavailable" src="/app-store-badge.svg" alt="Unavailable on the App Store" />
      {/if}
      {#if app.playStoreUrl}
        <a href={app.playStoreUrl} target="_blank" rel="noopener"><img src="/google-play-badge.png" alt="Get it on Google Play" /></a>
      {/if}
    </div>
  </section>
</div>

<dialog closedby="any" bind:this={dialog} aria-label="{app.name} screenshots">
  <div class="controls">
    <strong>Screenshots</strong>
    <button aria-label="Close" onclick={() => dialog.close()}>
      <svg class="close-icon" aria-hidden="true" viewBox="0 0 20 20">
        <path d="M3 3L17 17M17 3L3 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </button>
  </div>
  {#if shots.length}
      <img class="shot" loading="lazy" src={shots[index]} alt="{app.name} screenshot {index+1}" />
    <div class="controls">
      <button aria-label="Previous" onclick={() => move(-1)}><Arrow angle={180} /></button>
      <span aria-live="polite">{index+1} / {shots.length}</span>
      <button aria-label="Next" onclick={() => move(1)}><Arrow /></button>
    </div>
  {/if}
</dialog>

<style>
  .detail {
    max-width: 800px; margin: 0 auto; padding: 24px 0 12px;
    display: grid; grid-template-columns: minmax(380px,1fr) 1fr; row-gap: 24px;
  }
  .phone {
    width: min(380px,100%); aspect-ratio: 380/798; margin: 0 auto;
    position: relative; background: url('/iphone.png') center/100% 100%;
  }
  .phone > * {
    position: absolute; width: 84.21%; height: 71.18%; top: 14.54%; left: 7.895%;
    object-fit: contain; background: #111;
  }
  section { width: min(375px,100%); margin: 0 auto; padding-left: 12px; min-width: 0 }
  h2 { margin: 8px 4px 0; font: 400 24px/32px Roboto,sans-serif; letter-spacing: normal }
  .open {
    display: block; border: 1px solid currentColor; border-radius: 4px; padding: 0 17px;
    margin: 16px 4px 8px; font: 500 14px/1 Roboto,sans-serif; letter-spacing: 1.25px;
    text-transform: uppercase; min-height: 36px;
  }
  h2 + .open { margin-top: 8px }
  p { white-space: pre-line; overflow-wrap: anywhere; margin: 8px 6px 12px 4px; letter-spacing: .5px }
  .badges { display: grid; gap: 4px; width: min(200px,100%) }
  .badges img { width: 100%; display: block }
  .unavailable { opacity: .5; cursor: not-allowed }
  dialog {
    --dialog-background: #f5f5f5; --dialog-foreground: #212121; --dialog-header: white;
    background: var(--dialog-background); color: var(--dialog-foreground); border: 0; padding: 0;
    width: min(560px,96vw); max-height: 95dvh; border-radius: 4px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(33, 33, 33, 0.2)
  }
  :global(.dark) dialog {
    --dialog-background: #424242; --dialog-foreground: white; --dialog-header: #212121;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.25)
  }
  dialog::backdrop { background: transparent }
  .controls button { width: 44px; height: 44px; padding: 0 }
  .close-icon { width: 16px; height: 16px }
  .controls strong { font-size: 1.5rem; font-weight: 500 }
  .controls { display: flex; align-items: center; justify-content: space-between; padding: 3px 12px; background: var(--dialog-header); color: var(--dialog-foreground) }
  .shot { width: 100%; height: calc(95dvh - 124px); object-fit: contain; display: block; margin: 12px auto }
  @media(max-width:699px) { .detail { grid-template-columns: 100% } }
  @media(max-width:599px) {
    dialog { width: 100vw; max-width: none; height: 100dvh; max-height: none; border-radius: 0 }
    .shot { height: calc(100dvh - 124px) }
  }
  @media(max-width:480px) { .phone { width: min(285px,100%) } }
  @media(max-width:360px) { .phone { width: min(228px,100%) } }
</style>
