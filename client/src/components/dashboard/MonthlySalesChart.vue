<script setup>
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar } from "vue-chartjs";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const props = defineProps({
  data: {
    type: Array,
    required: true,
  },
});

const monthLabels = {
  "01": "Ocak",
  "02": "Şubat",
  "03": "Mart",
  "04": "Nisan",
  "05": "Mayıs",
  "06": "Haziran",
  "07": "Temmuz",
  "08": "Ağustos",
  "09": "Eylül",
  10: "Ekim",
  11: "Kasım",
  12: "Aralık",
};

const chartData = {
  labels: props.data.map((item) => {
    const [, month] = item.month.split("-");

    return monthLabels[month] || item.month;
  }),

  datasets: [
    {
      label: "Kazanılan Satış",
      data: props.data.map((item) => Number(item.value || 0)),
      backgroundColor: "#6366f1",
      hoverBackgroundColor: "#4f46e5",
      borderWidth: 0,
      borderRadius: 8,
      borderSkipped: false,
      maxBarThickness: 44,
    },
  ],
};

const options = {
  responsive: true,
  maintainAspectRatio: false,

  plugins: {
    legend: {
      display: false,
    },

    tooltip: {
      callbacks: {
        label(context) {
          return `₺${Number(context.raw || 0).toLocaleString("tr-TR")}`;
        },
      },
    },
  },

  scales: {
    x: {
      grid: {
        color: "rgba(148, 163, 184, 0.12)",
      },
      ticks: {
        color: "#94a3b8",
      },
    },

    y: {
      beginAtZero: true,

      grid: {
        color: "rgba(148, 163, 184, 0.12)",
      },

      ticks: {
        color: "#94a3b8",

        callback(value) {
          return `₺${Number(value).toLocaleString("tr-TR")}`;
        },
      },
    },
  },
};
</script>

<template>
  <div class="h-72">
    <Bar :data="chartData" :options="options" />
  </div>
</template>
