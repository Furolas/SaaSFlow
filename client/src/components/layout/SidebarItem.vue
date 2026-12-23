<script setup>
defineProps({
  item: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <li>
    <RouterLink
      :to="item.path"
      class="flex items-center gap-3 rounded-lg"
      active-class="menu-active"
    >
      <component
        :is="item.icon"
        class="w-5 h-5"
      />

      <span>
        {{ item.title }}
      </span>

    </RouterLink>
  </li>
</template>