import { createApp } from "vue";
import { createPinia } from "pinia";
import "vue-sonner/style.css";

import App from "./App.vue";
import router from "./router";

import { useAuthStore } from "@/stores/auth";

import Toast from "vue-toastification";
import "vue-toastification/dist/index.css";
import "./style.css";

const app = createApp(App);

const pinia = createPinia();
app.use(pinia);

const authStore = useAuthStore(pinia);

await authStore.initialize();
app.use(router);
app.use(Toast, {
  position: "top-right",
  timeout: 3000,
  closeOnClick: true,
  pauseOnHover: false,
  pauseOnFocusLoss: false,
  draggable: true,
  hideProgressBar: false,
});

app.mount("#app");
