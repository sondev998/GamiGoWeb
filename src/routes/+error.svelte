<script lang="ts">
  import { page } from '$app/state';
</script>
<div class="state-panel"><i class="bi bi-exclamation-circle"></i><h1>{page.status}</h1><p>{page.error?.message || 'Đã xảy ra lỗi.'}</p><a class="button" href="/">Về trang chủ</a></div>
