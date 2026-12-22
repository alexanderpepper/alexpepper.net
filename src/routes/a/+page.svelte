<script>
  import Icon from '../../lib/Icon.svelte'
  let { data } = $props()
</script>
<svelte:head><title>Alex Pepper</title></svelte:head>

<div class="gallery">
  {#each data.apps as app (app.id)}
    <div>
      <a href="/a/{app.id}" aria-label={app.name}><Icon id={app.id} /></a>
      {app.name}
    </div>
  {/each}
</div>

<style>
  .gallery {
    max-width: 1024px; margin: auto; display: grid; grid-template-columns: 1fr;
    text-align: center; font-size: 24px; line-height: 32px; row-gap: 24px; padding: 24px 0 12px;
  }
  a { display: block; margin: 0 auto 8px; width: min(180px,100%); border-radius: 22% }
  a:active { filter: brightness(1.2) }
  @media(min-width:480px) { .gallery { grid-template-columns: repeat(2,1fr) } }
  @media(min-width:600px) { .gallery { grid-template-columns: repeat(3,1fr) } }
  @media(min-width:960px) { .gallery { grid-template-columns: repeat(4,1fr) } }
</style>
