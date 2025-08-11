// src/main.ts
import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import { createPinia } from 'pinia'; // 1. 引入 Pinia

const app = createApp(App);

app.use(createPinia()); // 2. 安装 Pinia（必须在 router 之前或之后，只要在使用 store 前即可）
app.use(router);

app.mount('#app');