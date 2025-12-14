import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import store from './store';
import './assets/styles.css';

import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import $ from 'jquery';

// Luckysheet 依赖全局 jQuery
window.$ = window.jQuery = $;

const app = createApp(App);

app.use(router);
app.use(store);
app.use(ElementPlus);

app.mount('#app');
