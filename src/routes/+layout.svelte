<script>
  import '@fontsource/roboto/latin-400.css'
  import '@fontsource/roboto/latin-500.css'
  import './site.css'
  import { page } from '$app/state'
  let { children } = $props()

  import { toggle } from '../lib/theme.js'
</script>

{#if page.route.id === '/a' || page.route.id === '/a/[id]'}
  {@render children()}
{:else}
  {#if page.route.id !== '/p' && page.route.id !== '/r'}
    <header>
      <a class="brand" href="/a"><span>ap</span> Alex Pepper</a>
      <nav>
        <a class={{active: page.url.pathname.startsWith('/a')}} href="/a">Apps</a>
        <button aria-label="Toggle dark mode" onclick={toggle}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M12 3a9 9 0 0 0 0 18Z"/>
          </svg>
        </button>
      </nav>
    </header>
  {/if}
  <main>{@render children()}</main>
{/if}
