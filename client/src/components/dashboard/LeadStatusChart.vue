<script setup>
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

import { Doughnut } from "vue-chartjs";

ChartJS.register(ArcElement, Tooltip, Legend);

const props = defineProps({
  data: {
    type: Object,
    required: true,
  },
});

const chartData = {
  labels: ["Yeni", "İletişime Geçildi", "Teklif", "Kazanıldı", "Kaybedildi"],

  datasets: [
    {
      data: [
        props.data.new || 0,
        props.data.contacted || 0,
        props.data.proposal || 0,
        props.data.won || 0,
        props.data.lost || 0,
      ],

      backgroundColor: ["#3b82f6", "#f59e0b", "#06b6d4", "#22c55e", "#ef4444"],

      borderWidth: 0,
    },
  ],
};

const options = {
  responsive: true,

  maintainAspectRatio: false,

  plugins: {
    legend: {
      position: "bottom",

      labels: {
        padding: 20,
        color: "#94a3b8",
        boxWidth: 18,
        boxHeight: 10,
      },
    },
  },

  cutout: "65%",
};
</script>

<template>
  <div class="h-64 flex items-center justify-center">
    <Doughnut :data="chartData" :options="options" />
  </div>
</template>
