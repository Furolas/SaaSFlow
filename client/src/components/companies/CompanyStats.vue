<script setup>
import { Users, UserCheck, Briefcase, Activity } from "lucide-vue-next";

defineProps({
  stats: Object,
});
</script>

<template>
  <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
    <!-- Lead -->
    <div class="card bg-base-100 border border-base-300 shadow-sm rounded-2xl">
      <div class="card-body">
        <div class="flex justify-between items-center">
          <div>
            <p class="text-sm opacity-60">Toplam Lead</p>

            <h2 class="text-3xl font-bold mt-2">
              {{ stats.leads }}
            </h2>
          </div>

          <div
            class="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center"
          >
            <Users :size="22" />
          </div>
        </div>
      </div>
    </div>

    <!-- Customer -->
    <div class="card bg-base-100 border border-base-300 shadow-sm rounded-2xl">
      <div class="card-body">
        <div class="flex justify-between items-center">
          <div>
            <p class="text-sm opacity-60">Customer</p>

            <h2 class="text-3xl font-bold mt-2">
              {{ stats.customers }}
            </h2>
          </div>

          <div
            class="w-12 h-12 rounded-xl bg-success/10 text-success flex items-center justify-center"
          >
            <UserCheck :size="22" />
          </div>
        </div>
      </div>
    </div>

    <!-- Deal -->

    <div class="card bg-base-100 border border-base-300 shadow-sm rounded-2xl">
      <div class="card-body">
        <div class="flex justify-between items-center">
          <div>
            <p class="text-sm opacity-60">Deal</p>

            <h2 class="text-3xl font-bold mt-2">
              {{ stats.deals }}
            </h2>
          </div>

          <div
            class="w-12 h-12 rounded-xl bg-warning/10 text-warning flex items-center justify-center"
          >
            <Briefcase :size="22" />
          </div>
        </div>
      </div>
    </div>

    <!-- Activity -->

    <div class="card bg-base-100 border border-base-300 shadow-sm rounded-2xl">
      <div class="card-body">
        <div class="flex justify-between items-center">
          <div>
            <p class="text-sm opacity-60">Activity</p>

            <h2 class="text-3xl font-bold mt-2">
              {{ stats.activities }}
            </h2>
          </div>

          <div
            class="w-12 h-12 rounded-xl bg-info/10 text-info flex items-center justify-center"
          >
            <Activity :size="22" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
