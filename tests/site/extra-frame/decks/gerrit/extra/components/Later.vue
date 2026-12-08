<script setup lang="ts">
// Renders its click step only in a production build, so the print view (a development
// server) has no click on this slide and the published deck has one.
const built = import.meta.env.PROD
</script>

<template>
  <p v-if="built" v-click>only in the build</p>
</template>
