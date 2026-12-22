<script>
  let { id, size = 180 } = $props()
  const png = ['musicwatch','appwatch','bookwatch']
</script>

<img src="/icons/{id}.{png.includes(id) ? 'png' : 'jpg'}" alt="" width={size} height={size} />
<style>
  img {
    display: block; max-width: 100%; height: auto; border-radius: 22%;
    box-shadow: 0 5px 5px -3px #0003, 0 8px 10px 1px #0002, 0 3px 14px 2px #0002;
  }
</style>
