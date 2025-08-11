import { createRouter, createWebHistory } from 'vue-router';
import UploadPage from '../components/UploadPage.vue';
import SuccessPage from '../components/SuccessPage.vue';

const routes = [
  { path: '/', component: UploadPage },
  { path: '/success', component: SuccessPage },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;